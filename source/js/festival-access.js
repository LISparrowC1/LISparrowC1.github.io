(function () {
  "use strict";

  if (window.AlistFestivalAccess) return;

  function apiBase() {
    var meta = document.querySelector('meta[name="alist-wish-api"]');
    return (meta && meta.getAttribute("content") || "").trim().replace(/\/+$/, "");
  }

  function request(params, timeout) {
    var base = apiBase();
    if (!base) return Promise.reject(new Error("missing_api"));
    var url = new URL(base + "/api/festival-access");
    if (params) {
      if (params.festival) url.searchParams.set("festival", params.festival);
      if (params.year) url.searchParams.set("year", String(params.year));
    }
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(timeout) || 7000) : 0;
    var options = { method: "GET", cache: "no-store" };
    if (controller) options.signal = controller.signal;
    return fetch(url.toString(), options).then(function (response) {
      return response.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (error) { data = null; }
        if (!response.ok || !data) {
          var error = new Error("festival_access_" + response.status);
          error.status = response.status;
          error.data = data;
          throw error;
        }
        return data;
      });
    }).then(function (data) {
      if (timer) clearTimeout(timer);
      return data;
    }, function (error) {
      if (timer) clearTimeout(timer);
      throw error;
    });
  }

  window.AlistFestivalAccess = {
    apiBase: apiBase,
    current: function (timeout) {
      return request(null, timeout);
    },
    forFestival: function (festival, year, timeout) {
      return request({ festival: festival, year: year }, timeout);
    }
  };
})();
