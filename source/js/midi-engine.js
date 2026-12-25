(function (root) {
  "use strict";

  if (root.AlistMidi) return;

  var PPQ_FALLBACK = 480;
  var SAMPLE_BASE = "/music/samples/piano/";
  var SAMPLE_NAMES = ["A1", "C2", "Ds2", "Fs2", "A2", "C3", "Ds3", "Fs3", "A3", "C4", "Ds4", "Fs4", "A4", "C5", "Ds5", "Fs5", "A5", "C6", "Ds6", "Fs6", "A6", "C7", "Ds7", "Fs7", "A7", "C8"];
  var SAMPLE_PITCHES = [33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93, 96, 99, 102, 105, 108];
  var trackCache = {};
  var samplePromise = null;
  var sampleBuffers = null;
  var sharedContext = null;
  var TIMBRES = ["piano", "musicbox", "synth"];
  var synthCache = { musicbox: {}, synth: {} };

  function readString(bytes, offset, length) {
    var value = "";
    for (var i = 0; i < length; i++) value += String.fromCharCode(bytes[offset + i]);
    return value;
  }

  function readU16(bytes, offset) {
    return (bytes[offset] << 8) | bytes[offset + 1];
  }

  function readU32(bytes, offset) {
    return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
  }

  function parseMidi(input) {
    var bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (readString(bytes, 0, 4) !== "MThd") throw new Error("Not a MIDI file");
    var headerLength = readU32(bytes, 4);
    var format = readU16(bytes, 8);
    var trackCount = readU16(bytes, 10);
    var division = readU16(bytes, 12);
    var ppq = division & 0x8000 ? PPQ_FALLBACK : division;
    if (!ppq) ppq = PPQ_FALLBACK;

    var pos = 8 + headerLength;
    var rawNotes = [];
    var tempoEvents = [{ tick: 0, us: 500000 }];
    var sigEvents = [{ tick: 0, num: 4, den: 4 }];
    var tracks = [];
    var maxTick = 0;

    for (var t = 0; t < trackCount && pos + 8 <= bytes.length; t++) {
      if (readString(bytes, pos, 4) !== "MTrk") break;
      var length = readU32(bytes, pos + 4);
      var start = pos + 8;
      var end = Math.min(bytes.length, start + length);
      pos = end;
      var p = start;
      var tick = 0;
      var running = 0;
      var pending = {};
      var trackName = "";
      var noteCount = 0;

      while (p < end) {
        var delta = 0;
        var byte;
        do {
          if (p >= end) break;
          byte = bytes[p++];
          delta = (delta << 7) | (byte & 0x7f);
        } while (byte & 0x80);
        tick += delta;

        if (p >= end) break;
        var status = bytes[p];
        if (status & 0x80) {
          p++;
        } else {
          status = running;
        }
        if (status === 0xff) {
          if (p >= end) break;
          var metaType = bytes[p++];
          var metaLen = 0;
          do {
            byte = bytes[p++];
            metaLen = (metaLen << 7) | (byte & 0x7f);
          } while (byte & 0x80);
          if (metaType === 0x03) {
            trackName = "";
            for (var c = 0; c < metaLen && p + c < end; c++) trackName += String.fromCharCode(bytes[p + c]);
          } else if (metaType === 0x51 && metaLen === 3) {
            var us = (bytes[p] << 16) | (bytes[p + 1] << 8) | bytes[p + 2];
            if (us > 0) tempoEvents.push({ tick: tick, us: us });
          } else if (metaType === 0x58 && metaLen >= 2) {
            sigEvents.push({ tick: tick, num: bytes[p], den: 1 << bytes[p + 1] });
          }
          p += metaLen;
          running = 0;
        } else if (status === 0xf0 || status === 0xf7) {
          var sysLen = 0;
          do {
            byte = bytes[p++];
            sysLen = (sysLen << 7) | (byte & 0x7f);
          } while (byte & 0x80);
          p += sysLen;
          running = 0;
        } else {
          var eventType = status & 0xf0;
          var channel = status & 0x0f;
          var data1 = bytes[p++];
          var data2 = 0;
          if (eventType !== 0xc0 && eventType !== 0xd0) data2 = bytes[p++];
          if (eventType === 0x90 && data2 > 0) {
            var key = channel + ":" + data1;
            if (!pending[key]) pending[key] = [];
            pending[key].push({ tick: tick, pitch: data1, velocity: data2, track: t, channel: channel });
            noteCount++;
          } else if (eventType === 0x80 || (eventType === 0x90 && data2 === 0)) {
            var queue = pending[channel + ":" + data1];
            if (queue && queue.length) {
              var note = queue.shift();
              rawNotes.push({
                startTick: note.tick,
                endTick: Math.max(note.tick + 1, tick),
                pitch: note.pitch,
                velocity: note.velocity,
                track: note.track,
                channel: note.channel
              });
            }
          }
          running = status;
        }
      }
      Object.keys(pending).forEach(function (key) {
        var queue = pending[key];
        for (var q = 0; q < queue.length; q++) {
          var note = queue[q];
          rawNotes.push({
            startTick: note.tick,
            endTick: Math.max(note.tick + 1, tick),
            pitch: note.pitch,
            velocity: note.velocity,
            track: note.track,
            channel: note.channel
          });
        }
      });
      maxTick = Math.max(maxTick, tick);
      tracks.push({ index: t, name: trackName || "Track " + (t + 1), notes: noteCount, endTick: tick });
    }

    tempoEvents.sort(function (a, b) { return a.tick - b.tick; });
    var tempos = [];
    tempoEvents.forEach(function (event) {
      if (tempos.length && tempos[tempos.length - 1].tick === event.tick) tempos[tempos.length - 1].us = event.us;
      else tempos.push({ tick: event.tick, us: event.us });
    });
    if (!tempos.length || tempos[0].tick !== 0) tempos.unshift({ tick: 0, us: 500000 });
    sigEvents.sort(function (a, b) { return a.tick - b.tick; });
    var signatures = [];
    sigEvents.forEach(function (event) {
      if (signatures.length && signatures[signatures.length - 1].tick === event.tick) signatures[signatures.length - 1] = event;
      else signatures.push(event);
    });
    if (!signatures.length || signatures[0].tick !== 0) signatures.unshift({ tick: 0, num: 4, den: 4 });

    function tickToSeconds(targetTick) {
      var seconds = 0;
      var previousTick = 0;
      var tempo = 500000;
      for (var i = 0; i < tempos.length; i++) {
        if (tempos[i].tick > targetTick) break;
        seconds += ((tempos[i].tick - previousTick) * tempo) / 1000000 / ppq;
        previousTick = tempos[i].tick;
        tempo = tempos[i].us;
      }
      seconds += ((targetTick - previousTick) * tempo) / 1000000 / ppq;
      return seconds;
    }

    var notes = rawNotes.map(function (note) {
      var time = tickToSeconds(note.startTick);
      var end = tickToSeconds(note.endTick);
      return {
        midi: note.pitch,
        time: time,
        duration: Math.max(0.03, end - time),
        velocity: note.velocity,
        track: note.track,
        channel: note.channel,
        startTick: note.startTick,
        endTick: note.endTick
      };
    }).sort(function (a, b) { return a.time - b.time || a.midi - b.midi; });

    var duration = 0;
    var maxNoteTick = 0;
    rawNotes.forEach(function (note) {
      duration = Math.max(duration, tickToSeconds(note.endTick));
      maxNoteTick = Math.max(maxNoteTick, note.endTick);
    });
    var lastTick = Math.max(maxTick, maxNoteTick, 1);

    var measures = [];
    var cursor = 0;
    var sigIndex = 0;
    var currentSig = signatures[0];
    var guard = 0;
    while (cursor < lastTick && guard < 1024) {
      guard++;
      while (sigIndex + 1 < signatures.length && signatures[sigIndex + 1].tick <= cursor) {
        sigIndex++;
        currentSig = signatures[sigIndex];
      }
      var nextChange = sigIndex + 1 < signatures.length ? signatures[sigIndex + 1].tick : Infinity;
      var measureTicks = Math.round((ppq * 4 * currentSig.num) / currentSig.den);
      var length = measureTicks;
      if (nextChange > cursor && nextChange < cursor + measureTicks) length = nextChange - cursor;
      if (length <= 0) break;
      measures.push({
        index: measures.length,
        startTick: cursor,
        endTick: cursor + length,
        num: currentSig.num,
        den: currentSig.den,
        startSec: tickToSeconds(cursor),
        endSec: tickToSeconds(cursor + length),
        fullLength: length === measureTicks
      });
      cursor += length;
    }

    return {
      format: format,
      ppq: ppq,
      tracks: tracks,
      notes: notes,
      duration: duration,
      tempos: tempos,
      timeSignatures: signatures,
      measures: measures,
      tickToSeconds: tickToSeconds
    };
  }

  function getContext() {
    if (!sharedContext) {
      var Ctor = root.AudioContext || root.webkitAudioContext;
      if (!Ctor) throw new Error("Web Audio is not available");
      sharedContext = new Ctor();
    }
    return sharedContext;
  }

  function closestSampleIndex(midi) {
    var best = 0;
    var bestDistance = Infinity;
    for (var i = 0; i < SAMPLE_PITCHES.length; i++) {
      var distance = Math.abs(SAMPLE_PITCHES[i] - midi);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    return best;
  }

  function loadSamples(ctx, onProgress) {
    if (sampleBuffers) {
      if (onProgress) onProgress(1);
      return Promise.resolve(sampleBuffers);
    }
    if (samplePromise) return samplePromise;
    var done = 0;
    var total = SAMPLE_NAMES.length;
    var loaded = new Array(total);
    function loadAttempt(index, attempt) {
      var name = SAMPLE_NAMES[index];
      return fetch(SAMPLE_BASE + name + ".mp3")
        .then(function (response) {
          if (!response.ok) throw new Error("Sample " + name + " failed");
          return response.arrayBuffer();
        })
        .then(function (buffer) {
          return new Promise(function (resolve, reject) {
            ctx.decodeAudioData(buffer.slice(0), resolve, reject);
          });
        })
        .then(function (decoded) {
          done++;
          if (onProgress) onProgress(done / total);
          return { pitch: SAMPLE_PITCHES[index], buffer: decoded };
        })
        .catch(function (error) {
          if (attempt >= 2) throw error;
          return new Promise(function (resolve) {
            setTimeout(resolve, 300 * (attempt + 1));
          }).then(function () {
            return loadAttempt(index, attempt + 1);
          });
        });
    }
    var nextIndex = 0;
    function worker() {
      if (nextIndex >= total) return Promise.resolve();
      var index = nextIndex++;
      return loadAttempt(index, 0).then(function (item) {
        loaded[index] = item;
        return worker();
      });
    }
    var workers = [];
    for (var w = 0; w < 4; w++) workers.push(worker());
    samplePromise = Promise.all(workers).then(function () {
      var items = loaded;
      sampleBuffers = {};
      items.forEach(function (item) { sampleBuffers[item.pitch] = item.buffer; });
      return sampleBuffers;
    }).catch(function (error) {
      samplePromise = null;
      throw error;
    });
    return samplePromise;
  }

  function impulseResponse(ctx) {
    if (ctx.__alistReverb) return ctx.__alistReverb;
    var rate = ctx.sampleRate;
    var length = Math.floor(rate * 2.6);
    var impulse = ctx.createBuffer(2, length, rate);
    var seed = 20261225;
    for (var channel = 0; channel < 2; channel++) {
      var data = impulse.getChannelData(channel);
      for (var i = 0; i < length; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        var noise = seed / 2147483648 - 1;
        var decay = Math.pow(1 - i / length, 2.6) * (i < rate * 0.012 ? i / (rate * 0.012) : 1);
        data[i] = noise * decay * 0.8;
      }
    }
    ctx.__alistReverb = impulse;
    return impulse;
  }

  function normalizeTimbre(value) {
    return TIMBRES.indexOf(value) !== -1 ? value : "piano";
  }

  function synthBuffer(timbre, midi, ctx) {
    var cache = synthCache[timbre];
    if (!cache) return null;
    if (cache[midi]) return cache[midi];
    var rate = ctx.sampleRate;
    var length = Math.floor(rate * 2.6);
    var buffer = ctx.createBuffer(1, length, rate);
    var data = buffer.getChannelData(0);
    var frequency = 440 * Math.pow(2, (midi - 69) / 12);
    var partials = timbre === "musicbox"
      ? [[1, 1, 0.9, 0], [2, 0.35, 0.62, 0.2], [3, 0.19, 0.44, 0.45], [4.16, 0.1, 0.3, 0.8], [5.43, 0.06, 0.21, 1.1]]
      : [[1, 1, 0.95, 0], [2, 0.42, 0.75, 0.3], [3, 0.23, 0.6, 0.55], [4, 0.13, 0.45, 0.8], [5, 0.075, 0.34, 1.05]];
    var tau = timbre === "musicbox"
      ? Math.max(0.38, 1.0 - (midi - 48) * 0.0065)
      : Math.max(0.5, 1.25 - (midi - 48) * 0.0055);
    var max = 0;
    for (var i = 0; i < length; i++) {
      var time = i / rate;
      var value = 0;
      for (var p = 0; p < partials.length; p++) {
        var part = partials[p];
        var hz = frequency * part[0];
        if (hz >= rate * 0.46) continue;
        value += part[1] * Math.exp(-time / (tau * part[2])) * Math.sin(2 * Math.PI * hz * time + part[3]);
      }
      var attack = Math.min(1, time / 0.003);
      var release = Math.min(1, (length - i) / rate / 0.09);
      data[i] = value * attack * release;
      var abs = Math.abs(data[i]);
      if (abs > max) max = abs;
    }
    if (max > 0) {
      var scale = 0.5 / max;
      for (var j = 0; j < length; j++) data[j] *= scale;
    }
    cache[midi] = buffer;
    return buffer;
  }

  function prepareSynthesized(timbre, trackInfo, ctx) {
    var notes = trackInfo.notes || [];
    var seen = {};
    for (var i = 0; i < notes.length; i++) {
      var midi = notes[i].midi;
      if (seen[midi]) continue;
      seen[midi] = true;
      synthBuffer(timbre, midi, ctx);
    }
  }

  function createController(trackInfo, options) {
    var opts = options || {};
    var ctx = opts.context || getContext();
    var master = ctx.createGain();
    var compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 20;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.22;
    master.gain.value = 0.5;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    var reverb = ctx.createConvolver();
    reverb.buffer = impulseResponse(ctx);
    var wet = ctx.createGain();
    wet.gain.value = 0.14;
    master.connect(reverb);
    reverb.connect(wet);
    wet.connect(ctx.destination);

    var timbre = normalizeTimbre(opts.timbre);
    var playing = false;
    var sources = [];
    var offset = 0;
    var originTime = 0;
    var startAt = 0;
    var endTimer = 0;
    var playToken = 0;

    function emitState() {
      if (opts.onState) {
        try { opts.onState({ playing: playing, time: getTime(), duration: trackInfo.duration }); } catch (error) {}
      }
    }

    function prepare(which, onProgress) {
      which = which || timbre;
      if (which === "piano") {
        return loadSamples(ctx, onProgress || opts.onLoadProgress);
      }
      return Promise.resolve().then(function () {
        prepareSynthesized(which, trackInfo, ctx);
        if (onProgress) onProgress(1);
      });
    }

    function clearSources() {
      for (var i = 0; i < sources.length; i++) {
        try { sources[i].stop(); } catch (error) {}
        try { sources[i].disconnect(); } catch (error) {}
      }
      sources = [];
      if (endTimer) clearTimeout(endTimer);
      endTimer = 0;
    }

    function schedule(from, which) {
      var now = ctx.currentTime;
      startAt = now + 0.06;
      originTime = startAt - from;
      var notes = trackInfo.notes;
      if (which === "piano") {
        for (var i = 0; i < notes.length; i++) {
          var note = notes[i];
          if (note.time + note.duration <= from + 0.015) continue;
          var when = startAt + Math.max(0, note.time - from);
          if (note.time < from - 0.04) continue;
          var sampleIndex = closestSampleIndex(note.midi);
          var samplePitch = SAMPLE_PITCHES[sampleIndex];
          var buffer = sampleBuffers && sampleBuffers[samplePitch];
          if (!buffer) continue;
          var source = ctx.createBufferSource();
          source.buffer = buffer;
          source.playbackRate.value = Math.pow(2, (note.midi - samplePitch) / 12);
          var gain = ctx.createGain();
          var peak = Math.min(0.48, 0.16 + 0.4 * Math.pow(note.velocity / 127, 1.05));
          var hold = when + Math.max(0.06, note.duration * 0.82);
          var release = when + note.duration + 0.52;
          gain.gain.setValueAtTime(0.0001, when);
          gain.gain.linearRampToValueAtTime(peak, when + 0.012);
          gain.gain.setValueAtTime(peak, hold);
          gain.gain.exponentialRampToValueAtTime(0.0001, release);
          source.connect(gain);
          gain.connect(master);
          source.start(when);
          source.stop(release + 0.05);
          source.__when = when;
          source.onended = function () {};
          sources.push(source);
        }
      } else {
        for (var j = 0; j < notes.length; j++) {
          var synthNote = notes[j];
          if (synthNote.time + synthNote.duration <= from + 0.015) continue;
          if (synthNote.time < from - 0.04) continue;
          var synthWhen = startAt + Math.max(0, synthNote.time - from);
          var synth = synthBuffer(which, synthNote.midi, ctx);
          if (!synth) continue;
          var synthSource = ctx.createBufferSource();
          synthSource.buffer = synth;
          var synthGain = ctx.createGain();
          synthGain.gain.value = Math.min(0.42, 0.16 + 0.38 * Math.pow(synthNote.velocity / 127, 1.05));
          synthSource.connect(synthGain);
          synthGain.connect(master);
          synthSource.start(synthWhen);
          synthSource.__when = synthWhen;
          sources.push(synthSource);
        }
      }
      var remaining = Math.max(0, trackInfo.duration - from);
      endTimer = setTimeout(function () {
        if (!playing) return;
        playing = false;
        offset = trackInfo.duration;
        clearSources();
        emitState();
        if (opts.onEnded) {
          try { opts.onEnded(); } catch (error) {}
        }
      }, remaining * 1000 + 250);
    }

    function startPlayback(from, which) {
      clearSources();
      offset = Math.max(0, Math.min(from || 0, Math.max(0, trackInfo.duration - 0.01)));
      if (trackInfo.duration <= 0) return Promise.resolve();
      if (ctx.state === "suspended") {
        try { ctx.resume(); } catch (error) {}
      }
      playing = true;
      schedule(offset, which || timbre);
      emitState();
      return Promise.resolve();
    }

    function play(from) {
      var which = timbre;
      var token = ++playToken;
      return prepare(which).then(function () {
        if (token !== playToken || which !== timbre) return;
        return startPlayback(from === undefined ? offset : from, which);
      });
    }

    function pause() {
      playToken++;
      if (!playing) return;
      offset = getTime();
      playing = false;
      clearSources();
      emitState();
    }

    function resume() {
      if (playing) return Promise.resolve();
      var from = offset >= trackInfo.duration - 0.03 ? 0 : offset;
      return play(from);
    }

    function stop() {
      playToken++;
      playing = false;
      offset = 0;
      clearSources();
      emitState();
    }

    function seek(time) {
      var next = Math.max(0, Math.min(Number(time) || 0, trackInfo.duration));
      if (playing) return startPlayback(next, timbre);
      offset = next;
      emitState();
      return Promise.resolve();
    }

    function setTimbre(next) {
      next = normalizeTimbre(next);
      if (next === timbre) return Promise.resolve();
      var wasPlaying = playing;
      var position = getTime();
      clearSources();
      playing = false;
      var token = ++playToken;
      timbre = next;
      emitState();
      return prepare(next, opts.onLoadProgress).then(function () {
        if (token !== playToken || timbre !== next) return;
        if (wasPlaying) return startPlayback(position < trackInfo.duration - 0.03 ? position : 0, next);
      });
    }

    function getTime() {
      if (!playing) return offset;
      return Math.max(0, Math.min(trackInfo.duration, ctx.currentTime - originTime));
    }

    function setVolume(value) {
      master.gain.value = Math.max(0, Math.min(1.5, Number(value) || 0)) * 0.5;
    }

    function destroy() {
      playToken++;
      playing = false;
      clearSources();
      try { master.disconnect(); } catch (error) {}
      try { compressor.disconnect(); } catch (error) {}
      try { reverb.disconnect(); } catch (error) {}
      try { wet.disconnect(); } catch (error) {}
    }

    return {
      prepare: prepare,
      play: play,
      pause: pause,
      resume: resume,
      stop: stop,
      seek: seek,
      setTimbre: setTimbre,
      getTimbre: function () { return timbre; },
      getTime: getTime,
      getDuration: function () { return trackInfo.duration; },
      isPlaying: function () { return playing; },
      isReady: function () { return timbre === "piano" ? !!sampleBuffers : true; },
      setVolume: setVolume,
      destroy: destroy
    };
  }

  function load(url) {
    if (trackCache[url]) return trackCache[url];
    var promise = fetch(url)
      .then(function (response) {
        if (!response.ok) throw new Error("MIDI load failed: " + url);
        return response.arrayBuffer();
      })
      .then(parseMidi);
    trackCache[url] = promise;
    promise.catch(function () {
      if (trackCache[url] === promise) delete trackCache[url];
    });
    return promise;
  }

  root.AlistMidi = {
    parse: parseMidi,
    load: load,
    createController: createController,
    getContext: getContext,
    preloadSamples: function (onProgress) {
      return loadSamples(getContext(), onProgress);
    },
    TIMBRES: TIMBRES.slice(),
    SAMPLE_PITCHES: SAMPLE_PITCHES.slice()
  };
})(typeof window !== "undefined" ? window : globalThis);
