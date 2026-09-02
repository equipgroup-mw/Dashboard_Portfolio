(function () {
  "use strict";

  /* A small abstract bar+line chart, used as a subtle watermark on
     placeholder tiles (projects with no thumbnail image supplied). */
  var CHART_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140">' +
      '<rect x="14" y="70" width="20" height="55" fill="white"/>' +
      '<rect x="46" y="40" width="20" height="85" fill="white"/>' +
      '<rect x="78" y="88" width="20" height="37" fill="white"/>' +
      '<rect x="110" y="20" width="20" height="105" fill="white"/>' +
      '<polyline points="10,60 50,30 82,55 114,10 150,26 190,4" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );

  var ACCENTS = {
    gold: { a: "#2a2110", b: "#a8935a" },
    navy: { a: "#0d2136", b: "#1a3450" },
    slate: { a: "#20262c", b: "#57636d" }
  };

  function externalLinkIcon() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function buildTile(project) {
    var a = document.createElement("a");
    a.className = "tile size-" + (project.size || "normal");
    a.href = project.url || "#";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", project.title + " — opens in a new tab");

    var media = document.createElement("div");
    media.className = "tile-media";

    if (project.thumbnail) {
      var img = document.createElement("img");
      img.src = project.thumbnail;
      img.alt = "";
      img.loading = "lazy";
      media.appendChild(img);
    } else {
      var ph = document.createElement("div");
      ph.className = "placeholder";
      var colors = ACCENTS[project.accent] || ACCENTS.navy;
      ph.style.setProperty("--tile-a", colors.a);
      ph.style.setProperty("--tile-b", colors.b);
      ph.style.setProperty("--chart-mask", 'url("' + CHART_SVG + '")');
      media.appendChild(ph);
    }

    var sheen = document.createElement("div");
    sheen.className = "tile-sheen";

    var badge = document.createElement("div");
    badge.className = "tile-badge";
    badge.textContent = project.platform || "Dashboard";

    var arrow = document.createElement("div");
    arrow.className = "tile-arrow";
    arrow.innerHTML = externalLinkIcon();

    var overlay = document.createElement("div");
    overlay.className = "tile-overlay";
    overlay.innerHTML =
      '<div class="tile-rule"></div>' +
      '<div class="tile-title">' + escapeHTML(project.title) + "</div>" +
      '<div class="tile-meta">' + escapeHTML(project.client || "") + "</div>";

    a.appendChild(media);
    a.appendChild(sheen);
    a.appendChild(badge);
    a.appendChild(arrow);
    a.appendChild(overlay);

    return a;
  }

  function escapeHTML(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function renderGrid() {
    var grid = document.getElementById("dashboard-grid");
    if (!grid || typeof PROJECTS === "undefined") return;
    var frag = document.createDocumentFragment();
    PROJECTS.forEach(function (p) {
      frag.appendChild(buildTile(p));
    });
    grid.appendChild(frag);
  }

  // ============================================================
  // ANIME.JS SCROLL REVEALS
  // ============================================================
  function revealOnScroll() {
    var items = document.querySelectorAll(".tile, .reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { 
        el.classList.add("is-visible"); 
        anime.set(el, { opacity: 1, translateY: 0 });
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            anime({
              targets: entry.target,
              opacity: [0, 1],
              translateY: [26, 0],
              duration: 800,
              easing: 'easeOutCubic'
            });
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  // ============================================================
  // ANIME.JS HERO ENTRANCE (Smooth Apple-style ease with overshoot)
  // ============================================================
  function animateHero() {
    // Custom cubic-bezier tuned for a smooth, visible overshoot
    // The '2.95' makes it elegantly push past the target before settling
    var appleEase = 'cubicBezier(.22, 2.95, .36, 1)';
    var dropDistance = 40; 

    var tl = anime.timeline({
      easing: appleEase,
      duration: 1100 
    });

    tl.add({
      targets: '.hero .eyebrow',
      opacity: [0, 1],
      translateY: [dropDistance, 0],
      delay: 100
    })
    .add({
      targets: '.hero h1',
      opacity: [0, 1],
      translateY: [dropDistance, 0],
    }, '-=700') 
    .add({
      targets: '.hero p',
      opacity: [0, 1],
      translateY: [dropDistance, 0],
    }, '-=800')
    .add({
      targets: '.hero-actions',
      opacity: [0, 1],
      translateY: [dropDistance, 0],
    }, '-=800')
    .add({
      targets: '.hero-icon',
      opacity: [0, 1],
      // Starts smaller so the overshoot makes it pop beautifully
      scale: [0.75, 1], 
      duration: 1400
    }, '-=1000'); 
  }

  // ============================================================
  // ANIME.JS MAGNETIC BUTTONS
  // ============================================================
  function initMagneticButtons() {
    var magnets = document.querySelectorAll('.btn-gold');
    if (!magnets.length || window.matchMedia('(hover: none)').matches) return;

    magnets.forEach(function(magnet) {
      magnet.addEventListener('mousemove', function(e) {
        var rect = magnet.getBoundingClientRect();
        var relX = e.clientX - rect.left - rect.width / 2;
        var relY = e.clientY - rect.top - rect.height / 2;

        anime({
          targets: magnet,
          translateX: relX * 0.2,
          translateY: relY * 0.2,
          duration: 400,
          easing: 'easeOutQuad'
        });
      });

      magnet.addEventListener('mouseleave', function() {
        anime({
          targets: magnet,
          translateX: 0,
          translateY: 0,
          duration: 600,
          easing: 'easeOutElastic(1, .6)'
        });
      });
    });
  }

  // ============================================================
  // HEADER SCROLL STATE (Hide outside hero)
  // ============================================================
  function headerScrollState() {
    var header = document.querySelector(".site-header");
    var hero = document.querySelector(".hero");
    var backToTop = document.querySelector(".back-to-top");
    
    if (!header || !hero) return;

    function onScroll() {
      var currentScrollY = window.scrollY || document.documentElement.scrollTop;
      
      // Toggle dark background if scrolled past 40px
      header.classList.toggle("scrolled", currentScrollY > 40);
      
      // Show/hide back to top button
      if (backToTop) backToTop.classList.toggle("show", currentScrollY > 800);

      // Hide header when scrolled past the hero section
      if (currentScrollY > hero.offsetHeight) {
        header.classList.add("hidden");
      } else {
        header.classList.remove("hidden");
      }
    }
    
    document.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ============================================================
  // DYNAMIC VIEWPORT HEIGHT (Fixes mobile address bar jump)
  // ============================================================
  function setHeroHeight() {
    var hero = document.querySelector('.hero');
    if (hero) {
      hero.style.height = window.innerHeight + 'px';
    }
  }

  // ============================================================
  // LOAD HERO SVG
  // ============================================================
  function loadHeroSVG() {
    var svgContainer = document.getElementById("hero-logo-svg");
    if (!svgContainer) return;

    var svgUrl = "assets/equip-logo-large.svg"; 

    fetch(svgUrl)
      .then(function (response) {
        if (!response.ok) throw new Error("SVG not found");
        return response.text();
      })
      .then(function (svgText) {
        var temp = document.createElement("div");
        temp.innerHTML = svgText;
        var svgElement = temp.querySelector("svg");

        if (svgElement) {
          svgElement.setAttribute("width", "100%");
          svgElement.setAttribute("height", "100%");
          svgContainer.parentNode.replaceChild(svgElement, svgContainer);
        }
      })
      .catch(function (err) {
        console.warn("Could not load hero SVG:", err);
        svgContainer.src = svgUrl; 
      });
  }

  // ============================================================
  // INITIALIZE ON DOM LOAD
  // ============================================================
  document.addEventListener("DOMContentLoaded", function () {
    renderGrid();
    revealOnScroll();
    headerScrollState();
    setHeroHeight();
    window.addEventListener('resize', setHeroHeight);
    loadHeroSVG();
    animateHero();
    initMagneticButtons();
  });
})();
