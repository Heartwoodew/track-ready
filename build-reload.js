(function () {
  var CURRENT = "20261229183615-e0c5177e";
  var FLAG = "track-ready-build-reload";
  function rootUrl() {
    var base = document.querySelector("base");
    if (base && base.href) {
      var href = base.href;
      return href.charAt(href.length - 1) === "/" ? href : href + "/";
    }
    var path = location.pathname || "/";
    var cut = path.indexOf("/track-ready");
    if (cut === 0) return "/track-ready/";
    return "/";
  }
  fetch(rootUrl() + "build.json?_=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.id || data.id === CURRENT) {
        try { sessionStorage.removeItem(FLAG); } catch (e) {}
        return;
      }
      try {
        if (sessionStorage.getItem(FLAG) === data.id) return;
        sessionStorage.setItem(FLAG, data.id);
      } catch (e) {}
      var url = new URL(location.href);
      url.searchParams.set("trb", data.id);
      location.replace(url.toString());
    })
    .catch(function () {});
})();
