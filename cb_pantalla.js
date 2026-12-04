/* ChronoBeats — cb_pantalla.js
 * Todas las pantallas del centro de control caben en la pantalla, sin scroll,
 * en tablet (vertical u horizontal) y en tele:
 *   - LOBBY      horizontal: 2 columnas (sala + QR + jugadores | modos + décadas + empezar)
 *                vertical:   la disposición de siempre, reducida lo justo para caber
 *   - PARTIDA    horizontal: 3 columnas (marcador | canción | cronologías)
 *                vertical:   la disposición de siempre (cronologías debajo), reducida para caber
 *   - GANADOR    se reduce (o se amplía en tele grande) para caber entero
 * En horizontal todo se diseña para 1280×720 y se escala a la pantalla real.
 * Si aun así algo no cabe, esa parte se reduce de escala (zoom) hasta caber.
 * Se activa/desactiva solo; no toca la lógica del juego.
 */
(function () {
    'use strict';

    var CABECERA = 46; // alto reservado para el logo
    // tamaño de referencia: la disposición se diseña para 1280×720 y se escala a la pantalla real
    var BASE_W = 1280, BASE_H = 720;

    var css = [
        // comunes a todas las pantallas ajustadas
        'body.cb-fit{padding:0 !important;height:100vh;overflow:hidden !important}',
        'body.cb-fit .logo{font-size:1.45em !important;margin:0 !important;height:' + CABECERA + 'px;line-height:' + CABECERA + 'px}',
        'body.cb-fit .btn-hub{top:6px !important;left:8px !important;width:36px !important;height:36px !important;font-size:.8em !important}',
        '#cb-pantalla-completa{display:none;position:fixed;top:6px;left:52px;z-index:10000;width:36px;height:36px;border-radius:50%;' +
            'background:rgba(42,26,94,.85);color:#fff;border:2px solid var(--neon,#00f2ff);line-height:0;cursor:pointer;padding:0}',
        'body.cb-fit #cb-pantalla-completa{display:block}',
        'body.cb-fit #live-room-code{top:5px !important;right:8px !important;padding:5px 10px !important;font-size:1em !important}',

        // rejilla de 3 columnas a pantalla completa
        'body.cb-tv #dashboard{max-width:none !important;margin:0 !important;box-sizing:border-box;' +
            'padding:0 10px 10px;' +
            'grid-template-columns:22% minmax(0,1fr) 30% !important;gap:10px !important;align-items:stretch}',
        'body.cb-tv #dashboard > *{min-height:0;min-width:0;box-sizing:border-box}',

        // columna 1: turno + marcador; el historial se lleva el hueco que sobre
        'body.cb-tv .sidebar{max-height:none !important;overflow:hidden !important;display:flex;flex-direction:column;padding:10px !important}',
        'body.cb-tv .sidebar > div[style*="text-align:center"]{margin-bottom:6px !important}',
        'body.cb-tv #event-log{flex:1 1 auto;max-height:none !important;min-height:30px;margin-top:6px !important}',
        'body.cb-tv #leaderboard-list.two-cols,body.cb-tvv #leaderboard-list.two-cols{display:block !important}',
        'body.cb-tv .leader-wrap,body.cb-tvv .leader-wrap{margin-bottom:5px}',
        'body.cb-tv .leader-item,body.cb-tvv .leader-item{margin-bottom:0 !important;padding:5px 8px !important}',
        'body.cb-tv .leader-item > div:first-child,body.cb-tvv .leader-item > div:first-child{margin-right:8px !important}',
        'body.cb-tv .leader-item > div:first-child > img,body.cb-tvv .leader-item > div:first-child > img,' +
            'body.cb-tv .leader-item > div:first-child > div:not(.wanted-poster),body.cb-tvv .leader-item > div:first-child > div:not(.wanted-poster){width:38px !important;height:38px !important;font-size:1.1em !important}',
        'body.cb-tv .leader-item .wanted-poster,body.cb-tvv .leader-item .wanted-poster{display:none !important}',
        'body.cb-tv .leader-item .neon-chip,body.cb-tvv .leader-item .neon-chip{width:8px !important;height:8px !important;margin-right:2px}',
        'body.cb-tv .progress-bar-wrap,body.cb-tvv .progress-bar-wrap{margin:2px 0 0 !important}',

        // columna 2: canción; el contador de tiempo va arriba a la derecha de la tarjeta
        'body.cb-tv .main-content{overflow:hidden;display:flex;flex-direction:column}',
        'body.cb-tv .validation-area{position:relative;flex:1 1 auto;padding:10px !important;gap:8px !important;justify-content:flex-start}',
        'body.cb-tv #countdown-ring{position:absolute !important;top:22px;right:22px;margin:0 !important;z-index:5}',
        'body.cb-tv .val-card{padding:12px !important}',
        'body.cb-tv #host-instructions{margin:0 !important}',

        // columna 3: cronologías de todos, compactas
        'body.cb-tv #global-timelines{margin:0 !important;overflow:hidden;align-content:start;gap:6px !important}',
        'body.cb-tv #global-timelines .player-row{padding:6px 10px !important}',
        'body.cb-tv #global-timelines .slots{flex-wrap:wrap;overflow:visible;gap:4px}',
        'body.cb-tv #global-timelines .slot{min-width:42px}',
        'body.cb-tv #global-timelines .slot:not(.filled){min-width:10px;width:10px;padding:0 !important;opacity:.6}',
        'body.cb-tv #global-timelines .slot .cb-repes,body.cb-tvv #global-timelines .slot .cb-repes{top:-7px;right:-7px;font-size:.75em;padding:2px 4px}',

        // ---------- PARTIDA en vertical: cronologías dentro del panel, a todo el ancho, debajo ----------
        'body.cb-tvv #dashboard{margin:0 auto !important;box-sizing:border-box;padding:0 10px 10px}',
        'body.cb-tvv #global-timelines{grid-column:1 / -1;margin:0 !important}',
        'body.cb-tvv #global-timelines .slots{overflow:visible;flex-wrap:wrap;padding-top:6px}',

        // ---------- LOBBY ----------
        // fuera del modo horizontal los contenedores de columna no existen a efectos de diseño
        '#cb-lobby-izq,#cb-lobby-der{display:contents}',
        // en el lobby las cronologías (vacías) no pintan nada: antes salían debajo al pulsar LISTO
        'body.cb-lobby-h #global-timelines,body.cb-lobby-v #global-timelines{display:none !important}',
        'body.cb-lobby-v #lobby{margin:0 auto !important;padding-top:4px !important;padding-bottom:10px}',
        'body.cb-lobby-v #join-code{margin:6px auto 8px !important}',
        'body.cb-lobby-h #lobby{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);' +
            'column-gap:28px;max-width:none !important;margin:0 !important;padding:0 24px 12px !important;box-sizing:border-box}',
        'body.cb-lobby-h #cb-continuar{grid-column:1 / -1}',
        'body.cb-lobby-h #cb-lobby-izq,body.cb-lobby-h #cb-lobby-der{grid-row:2;min-height:0;min-width:0;overflow:hidden;' +
            'display:flex;flex-direction:column;align-items:center;justify-content:center}',
        'body.cb-lobby-h #cb-lobby-izq{grid-column:1}',
        'body.cb-lobby-h #cb-lobby-der{grid-column:2}',
        'body.cb-lobby-h #join-code{margin:0 auto 6px !important;font-size:3.2em !important}',
        'body.cb-lobby-h #qr-container{margin:6px auto 12px !important}',
        // QR grande: en la tele hay que poder escanearlo desde el sofá
        'body.cb-lobby-h #qr-code canvas,body.cb-lobby-h #qr-code img{width:190px !important;height:190px !important;image-rendering:pixelated}',
        'body.cb-lobby-h #lobby-players{margin-bottom:0 !important;max-width:100%;gap:8px !important}',
        'body.cb-lobby-h #lobby-players .player-tag{width:104px !important;padding:6px 6px !important;gap:4px}',
        'body.cb-lobby-h #lobby-players .player-tag > img:first-child,body.cb-lobby-h #lobby-players .player-tag > div:first-child{' +
            'width:44px !important;height:44px !important;min-width:44px}',
        'body.cb-lobby-h #mode-selector{margin-bottom:10px !important}',
        'body.cb-lobby-h .cb-modos{flex-wrap:nowrap !important;gap:8px !important}',
        'body.cb-lobby-h .cb-modos button img{width:84px !important;height:84px !important}',
        'body.cb-lobby-h #cb-lobby-der > div{width:100%}',
        'body.cb-lobby-h #start-btn{margin-top:6px !important}',

        // ---------- GANADOR ----------
        'body.cb-fit #winner-screen,#winner-screen.cb-fit-ganador{overflow:hidden !important;padding:8px 12px !important;justify-content:center !important}',
        '#cb-ganador-caja{width:100%;display:flex;flex-direction:column;align-items:center;flex:none}',
        '#cb-gan-izq,#cb-gan-der{display:contents}',
        '.cb-gan-botones{order:9}',
        'body.cb-fit #winner-screen h1{margin-top:0 !important}',
        'body.cb-gan-h #cb-ganador-caja{display:grid;grid-template-columns:minmax(0,56%) minmax(0,1fr);column-gap:28px;align-items:center;max-width:1260px}',
        'body.cb-gan-h #cb-gan-izq,body.cb-gan-h #cb-gan-der{display:flex;flex-direction:column;align-items:center;min-width:0}',
        'body.cb-gan-h #cb-gan-izq > div[style*="max-width:1100px"]{margin:6px auto !important;padding-top:4px !important}',
        'body.cb-gan-h #cb-gan-der > *{width:100% !important;max-width:640px !important}',
        'body.cb-gan-h #winner-stats{margin:0 0 10px !important}',
        'body.cb-gan-h #winner-ranking{margin:0 !important;display:block !important}',
        'body.cb-gan-h #winner-ranking > div{display:grid !important;grid-template-columns:1fr 1fr;gap:8px !important}',
        'body.cb-gan-h #winner-ranking .rank-card{width:auto !important;min-width:0 !important;max-width:none !important;margin:0 !important;box-sizing:border-box}',
        'body.cb-gan-h .cb-gan-botones{margin-top:12px !important;flex-wrap:nowrap !important;gap:8px !important}',
        'body.cb-gan-h .cb-gan-botones .btn-start{padding:12px 20px !important;font-size:1em !important;white-space:nowrap}'
    ].join('\n');

    var st = document.createElement('style');
    st.id = 'cb-pantalla-css';
    st.textContent = css;
    document.head.appendChild(st);

    function el(id) { return document.getElementById(id); }

    function enPartida() {
        var d = el('dashboard');
        return !!d && d.style.display === 'grid';
    }
    function horizontal() {
        return window.innerWidth >= 900 && window.innerWidth > window.innerHeight;
    }

    // Las cronologías pasan a ser la 3ª columna en horizontal y vuelven debajo en vertical
    function colocarCronologias(tv) {
        var d = el('dashboard'), g = el('global-timelines');
        if (!d || !g) return;
        if (tv && g.parentNode !== d) d.appendChild(g);
        else if (!tv && g.parentNode === d) d.parentNode.insertBefore(g, d.nextSibling);
    }

    // Reduce la escala de una columna lo justo para que quepa sin scroll
    function encajar(col) {
        if (!col) return;
        var antes = col.style.zoom;
        col.style.zoom = '';
        var cabe = col.clientHeight, necesita = col.scrollHeight;
        var z = '';
        if (cabe > 0 && necesita > cabe + 1) z = String(Math.max(0.45, Math.floor(cabe / necesita * 1000) / 1000));
        col.style.zoom = z;
        if (z !== antes) col.setAttribute('data-cb-zoom', z || '1');
    }

    // Contenedores de columna del lobby (en vertical son display:contents y no cambian nada)
    function prepararLobby() {
        var lobby = el('lobby');
        if (!lobby || el('cb-lobby-izq')) return;
        var izq = document.createElement('div'); izq.id = 'cb-lobby-izq';
        var der = document.createElement('div'); der.id = 'cb-lobby-der';
        var hijos = Array.prototype.slice.call(lobby.children);
        var ref = null;
        hijos.forEach(function (h) {
            if (h.id === 'cb-continuar') return;
            if (!ref) ref = h;
            var esIzq = h.id === 'join-code' || h.id === 'qr-container' || h.id === 'lobby-players' ||
                (h.tagName === 'BUTTON' && /resetRoomCode/.test(h.getAttribute('onclick') || ''));
            (esIzq ? izq : der).appendChild(h);
        });
        lobby.appendChild(izq);
        lobby.appendChild(der);
    }

    // Todo lo que hay dentro de la pantalla de ganador va en una caja que se puede escalar
    function prepararGanador() {
        var ws = el('winner-screen');
        if (!ws || el('cb-ganador-caja')) return;
        var caja = document.createElement('div'); caja.id = 'cb-ganador-caja';
        while (ws.firstChild) caja.appendChild(ws.firstChild);
        ws.appendChild(caja);
        // dos columnas para horizontal (en vertical son display:contents y el orden visual no cambia)
        var izq = document.createElement('div'); izq.id = 'cb-gan-izq';
        var der = document.createElement('div'); der.id = 'cb-gan-der';
        Array.prototype.slice.call(caja.children).forEach(function (h) {
            var esDer = h.id === 'winner-stats' || h.id === 'winner-ranking' || h.id === 'winner-replay';
            if (h.querySelector && h.querySelector('button[onclick^="rematch"]')) h.classList.add('cb-gan-botones');
            (esDer ? der : izq).appendChild(h);
        });
        caja.appendChild(izq);
        caja.appendChild(der);
    }

    function setSiCambia(elem, prop, val) { if (elem.style[prop] !== val) elem.style[prop] = val; }

    // Escala un bloque entero para que su alto natural quepa en "alto" px (puede ampliar hasta maxZ)
    function encajarEntero(elem, alto, maxZ) {
        if (!elem) return;
        var antes = elem.style.zoom;
        elem.style.zoom = ''; elem.style.height = '';
        var nat = elem.scrollHeight;
        var z = 1;
        if (nat > 0) z = Math.min(maxZ, alto / nat);
        z = Math.max(0.45, Math.floor(z * 1000) / 1000);
        var zs = z === 1 ? '' : String(z);
        elem.style.zoom = zs;
        if (zs !== antes) elem.setAttribute('data-cb-zoom', zs || '1');
    }

    function escalaBase() {
        var s = Math.min(window.innerWidth / BASE_W, (window.innerHeight - CABECERA) / (BASE_H - CABECERA));
        return Math.max(0.6, Math.min(3, Math.floor(s * 100) / 100));
    }

    function pantallaActual() {
        var ws = el('winner-screen');
        if (ws && ws.style.display && ws.style.display !== 'none') return 'ganador';
        if (enPartida()) return 'partida';
        var lb = el('lobby');
        if (lb && lb.style.display !== 'none' && lb.offsetParent !== null) return 'lobby';
        return '';
    }

    var CLASES = ['cb-fit', 'cb-tv', 'cb-tvv', 'cb-lobby-h', 'cb-lobby-v', 'cb-gan-h'];
    var estado = '';
    function limpiarZooms() {
        ['#dashboard', '#dashboard .sidebar', '#dashboard .main-content', '#global-timelines', '#lobby',
            '#cb-lobby-izq', '#cb-lobby-der', '#cb-ganador-caja'].forEach(function (s) {
            var c = document.querySelector(s); if (c) { c.style.zoom = ''; c.style.height = ''; }
        });
    }

    function ajustar() {
        var p = pantallaActual(), h = horizontal();
        var clases = [];
        if (p === 'partida') clases = ['cb-fit', h ? 'cb-tv' : 'cb-tvv'];
        else if (p === 'lobby') clases = ['cb-fit', h ? 'cb-lobby-h' : 'cb-lobby-v'];
        else if (p === 'ganador') clases = h ? ['cb-fit', 'cb-gan-h'] : ['cb-fit'];
        var nuevo = clases.join(' ') + '|' + p;
        if (nuevo !== estado) {
            estado = nuevo;
            CLASES.forEach(function (c) { document.body.classList.toggle(c, clases.indexOf(c) !== -1); });
            colocarCronologias(p === 'partida');
            limpiarZooms();
        }
        var alto = window.innerHeight - CABECERA;
        var s = h ? escalaBase() : 1;

        if (p === 'partida' && h) {
            var d = el('dashboard');
            setSiCambia(d, 'zoom', s === 1 ? '' : String(s));
            setSiCambia(d, 'height', Math.floor(alto / s) + 'px');
            encajar(document.querySelector('#dashboard .sidebar'));
            encajar(document.querySelector('#dashboard .main-content'));
            encajar(el('global-timelines'));
        } else if (p === 'partida') {
            encajarEntero(el('dashboard'), alto, 1);
        } else if (p === 'lobby' && h) {
            var lb = el('lobby');
            setSiCambia(lb, 'zoom', s === 1 ? '' : String(s));
            setSiCambia(lb, 'height', Math.floor(alto / s) + 'px');
            encajar(el('cb-lobby-izq'));
            encajar(el('cb-lobby-der'));
        } else if (p === 'lobby') {
            encajarEntero(el('lobby'), alto, 1);
        }
        if (p === 'ganador') {
            // la pantalla de ganador ocupa toda la pantalla (va por encima del logo)
            encajarEntero(el('cb-ganador-caja'), window.innerHeight - 16, s);
        }
        descartarPropios();
    }

    // observadores de cambios; al terminar cada ajuste se descartan los cambios que ha hecho el propio ajuste
    var observadores = [];
    function observar(nodo, opciones) {
        var o = new MutationObserver(pronto);
        o.observe(nodo, opciones);
        observadores.push(o);
    }
    function descartarPropios() { observadores.forEach(function (o) { o.takeRecords(); }); }

    var pendiente = null;
    function pronto() {
        if (pendiente) return;
        pendiente = setTimeout(function () { pendiente = null; ajustar(); }, 120);
    }

    window.addEventListener('resize', pronto);
    window.addEventListener('orientationchange', pronto);

    // botón de pantalla completa (los navegadores de las teles suelen tener barras que restan alto)
    function botonPantallaCompleta() {
        var de = document.documentElement;
        var pedir = de.requestFullscreen || de.webkitRequestFullscreen;
        if (!pedir || document.getElementById('cb-pantalla-completa')) return;
        var b = document.createElement('button');
        b.id = 'cb-pantalla-completa';
        b.type = 'button';
        b.title = 'Pantalla completa';
        b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" style="display:block;margin:auto">' +
            '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
        b.addEventListener('click', function () {
            var dentro = document.fullscreenElement || document.webkitFullscreenElement;
            try {
                if (dentro) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
                else pedir.call(de);
            } catch (e) {}
        });
        document.body.appendChild(b);
    }

    function iniciar() {
        botonPantallaCompleta();
        prepararLobby();
        prepararGanador();
        var d = el('dashboard');
        if (window.MutationObserver) {
            ['lobby', 'cb-ganador-caja'].forEach(function (id) {
                var x = el(id); if (x) observar(x, { childList: true, subtree: true, characterData: true });
            });
            ['lobby', 'winner-screen'].forEach(function (id) {
                var x = el(id); if (x) observar(x, { attributes: true, attributeFilter: ['style'] });
            });
        }
        if (d && window.MutationObserver) {
            // cambios de contenido (jugadores, cartas, botones que aparecen) y el display del panel
            observar(d, { childList: true, subtree: true, characterData: true });
            observar(d, { attributes: true, attributeFilter: ['style'] });
            var vc = el('val-card-ui');
            if (vc) observar(vc, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
        }
        // red de seguridad por si algo cambia de tamaño sin tocar el DOM (fuentes, imágenes)
        setInterval(ajustar, 1500);
        ajustar();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();

    window.cbAjustarPantalla = ajustar;
})();
