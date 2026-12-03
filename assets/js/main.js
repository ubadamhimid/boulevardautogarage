(function () {
  "use strict";

  var WHATSAPP_NUMMER = "31684899661";

  // Openingstijden per weekdag (0 = zondag), in minuten na middernacht. null = gesloten
  var TIJDEN = {
    0: null,         // zo gesloten
    1: [540, 1020],  // ma 9.00 – 17.00
    2: [540, 1020],
    3: [540, 1020],
    4: [540, 1020],
    5: [540, 1020],
    6: [600, 960]    // za 10.00 – 16.00
  };
  var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h + "." + (m < 10 ? "0" : "") + m;
  }

  // Huidige tijd in Nederland, ongeacht de tijdzone van de bezoeker
  function nuInNL() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var dag = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      return { dag: dag, min: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { dag: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  // Open / gesloten melding + vandaag markeren
  var nu = nuInNL();
  var rij = document.querySelector('.hours tr[data-days="' + nu.dag + '"]');
  if (rij) rij.classList.add("today");
  var status = document.getElementById("open-now");
  if (status) {
    var t = TIJDEN[nu.dag];
    if (t && nu.min >= t[0] && nu.min < t[1]) {
      status.textContent = "Nu geopend, tot " + fmt(t[1]) + " uur";
      status.classList.add("is-open");
    } else {
      var volgende = (t && nu.min < t[0]) ? nu.dag : (nu.dag + 1) % 7;
      while (!TIJDEN[volgende]) volgende = (volgende + 1) % 7;
      var wanneer = volgende === nu.dag ? "vandaag" : (volgende === (nu.dag + 1) % 7 ? "morgen" : "op " + DAGEN[volgende]);
      status.textContent = "Nu gesloten, " + wanneer + " weer open vanaf " + fmt(TIJDEN[volgende][0]) + " uur";
      status.classList.add("is-closed");
    }
  }

  var jaar = document.getElementById("jaar");
  if (jaar) jaar.textContent = new Date().getFullYear();

  // Kaart pas laden na klik (sneller + privacyvriendelijk)
  var mapBtn = document.getElementById("load-map");
  if (mapBtn) {
    mapBtn.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.title = "Kaart: Boulevard Autogarage, Fluorweg 49j, Amersfoort";
      iframe.src = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1200!2d5.3491366!3d52.1671559!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c6418ef05a161d%3A0x399af7ed817d6993!2sBoulevard%20Autogarage!5e0!3m2!1snl!2snl!4v1796190000000!5m2!1snl!2snl";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.setAttribute("allowfullscreen", "");
      var box = document.getElementById("map");
      box.innerHTML = "";
      box.appendChild(iframe);
    });
  }

  // ---------- Afspraakformulier -> WhatsApp ----------
  var form = document.getElementById("booking-form");
  if (!form) return;

  var datum = form.elements.datum;
  var dienst = form.elements.dienst;
  var kenteken = form.elements.kenteken;
  var foutBox = document.getElementById("form-error");

  // Vroegst mogelijke datum = vandaag (lokale datum)
  var vandaag = new Date();
  var iso = function (d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  datum.min = iso(vandaag);

  // Dienst vooraf kiezen vanuit de dienstenkaarten
  document.querySelectorAll("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () {
      dienst.value = a.getAttribute("data-service");
    });
  });

  kenteken.addEventListener("input", function () {
    var pos = kenteken.selectionStart;
    kenteken.value = kenteken.value.toUpperCase();
    try { kenteken.setSelectionRange(pos, pos); } catch (e) {}
  });

  form.querySelectorAll("input, select, textarea").forEach(function (el) {
    el.addEventListener("input", function () { el.removeAttribute("aria-invalid"); });
    el.addEventListener("change", function () { el.removeAttribute("aria-invalid"); });
  });

  function datumTekst(waarde) {
    var p = waarde.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    try {
      return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
    } catch (e) {
      return p[2] + "-" + p[1] + "-" + p[0];
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (n) { return (form.elements[n].value || "").trim(); };

    var fouten = [];
    var eerste = null;
    var markeer = function (naam, tekst) {
      form.elements[naam].setAttribute("aria-invalid", "true");
      fouten.push(tekst);
      if (!eerste) eerste = form.elements[naam];
    };

    if (!v("naam")) markeer("naam", "uw naam");
    var tel = v("telefoon").replace(/[^\d+]/g, "");
    if (tel.length < 10) markeer("telefoon", "een geldig telefoonnummer");
    if (v("kenteken").replace(/[^A-Za-z0-9]/g, "").length < 4) markeer("kenteken", "uw kenteken");
    if (!v("dienst")) markeer("dienst", "de dienst");
    if (!v("datum")) markeer("datum", "een voorkeursdatum");
    else if (v("datum") < datum.min) markeer("datum", "een datum vanaf vandaag");

    if (fouten.length) {
      foutBox.textContent = "Vul nog in: " + fouten.join(", ") + ".";
      foutBox.hidden = false;
      eerste.focus();
      return;
    }
    foutBox.hidden = true;

    var regels = [
      "Hallo Boulevard Autogarage, ik wil graag een afspraak maken.",
      "",
      "*Naam:* " + v("naam"),
      "*Telefoon:* " + v("telefoon"),
      "*Kenteken:* " + v("kenteken").toUpperCase(),
    ];
    if (v("auto")) regels.push("*Auto:* " + v("auto"));
    regels.push("*Dienst:* " + v("dienst"));
    regels.push("*Voorkeursdatum:* " + datumTekst(v("datum")));
    regels.push("*Voorkeurstijd:* " + v("tijd"));
    if (v("opmerking")) regels.push("*Opmerking:* " + v("opmerking"));
    regels.push("", "Graag hoor ik of dit uitkomt. Bedankt!");

    var url = "https://wa.me/" + WHATSAPP_NUMMER + "?text=" + encodeURIComponent(regels.join("\n"));
    window.location.href = url;
  });
})();
