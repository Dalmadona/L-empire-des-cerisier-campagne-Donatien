const lieux = document.querySelectorAll("svg a");
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popup-title");
const popupDesc = document.getElementById("popup-desc");
const popupLinks = document.getElementById("popup-links");
const closeBtn = document.getElementById("close");
const tooltip = document.getElementById("tooltip");



// FIX ZOOM + DEPLACEMENT 

const mapWrapper = document.querySelector(".map__wrapper");

let scale = 1;
let posX = 0;
let posY = 0;

let isDragging = false;
let startX, startY;
let lastDistance = null;

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 5;

function updateTransform() {
    if (!mapWrapper) return;
    mapWrapper.style.transform =
        `translate(${posX}px, ${posY}px) scale(${scale})`;
}


// OUVERTURE POPUP

// Pour téléphone
lieux.forEach(lieu => {

    let moved = false;

    lieu.addEventListener("touchstart", function () {
        moved = false;
    }, { passive: true });

    lieu.addEventListener("touchmove", function () {
        moved = true;
    }, { passive: true });

    lieu.addEventListener("touchend", function (e) {

        if (moved) return;

        const title = this.dataset.title || "";
        const desc = this.dataset.desc || "";
        const links = this.dataset.links || "";

        popupTitle.textContent = title;
        popupDesc.innerHTML = desc.replace(/\\n/g, "<br>");

        const list = links.split(";").filter(Boolean);

        popupLinks.innerHTML = "";

        if (list.length === 0) {
            popupLinks.style.display = "none";
        } else {
            popupLinks.style.display = "block";

            list.forEach(file => {
                const a = document.createElement("a");
                a.href = file;
                a.textContent = file.replace(".html", "");
                a.target = "_blank";
                a.style.display = "block";
                a.style.marginTop = "5px";

                popupLinks.appendChild(a);
            });
        }

        popup.classList.remove("hidden");

    });

    // Pour PC
    lieu.addEventListener("click", function(e) {
        e.preventDefault();

        const title = this.dataset.title || "";
        const desc = this.dataset.desc || "";
        const links = this.dataset.links || "";

        popupTitle.textContent = title;
        popupDesc.innerHTML = desc.replace(/\\n/g, "<br>");

        const list = links.split(";").filter(Boolean);

        popupLinks.innerHTML = "";

        if (list.length === 0) {
            popupLinks.style.display = "none";
        } else {
            popupLinks.style.display = "block";

            list.forEach(file => {
                const a = document.createElement("a");
                a.href = file;
                a.textContent = file.replace(".html", "");
                a.target = "_blank";
                a.style.display = "block";
                a.style.marginTop = "5px";

                popupLinks.appendChild(a);
            });
        }

        popup.classList.remove("hidden");
    });

});


// FERMETURE POPUP

closeBtn.addEventListener("click", () => {
    popup.classList.add("hidden");
});

popup.addEventListener("click", (e) => {
    if (e.target === popup) {
        popup.classList.add("hidden");
    }
});



//  ZOOM MOLETTE

mapWrapper?.addEventListener("wheel", (e) => {
    e.preventDefault();

    const zoomSpeed = 0.1;

    if (e.deltaY < 0) {
        scale += zoomSpeed;
    } else {
        scale -= zoomSpeed;
    }

    scale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));

    updateTransform();
}, { passive: false });


// DRAG SOURIS

window.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.clientX - posX;
    startY = e.clientY - posY;
    if (mapWrapper) mapWrapper.style.cursor = "grabbing";
});

window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    posX = e.clientX - startX;
    posY = e.clientY - startY;

    updateTransform();
});

window.addEventListener("mouseup", () => {
    isDragging = false;
    if (mapWrapper) mapWrapper.style.cursor = "grab";
});

// TOUCH

mapWrapper?.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
        isDragging = true;
        startX = e.touches[0].clientX - posX;
        startY = e.touches[0].clientY - posY;
    }

    if (e.touches.length === 2) {
        isDragging = false;
        lastDistance = getDistance(e.touches[0], e.touches[1]);
    }
}, { passive: false });

mapWrapper?.addEventListener("touchmove", (e) => {
    e.preventDefault();

    if (e.touches.length === 1 && isDragging) {
        posX = e.touches[0].clientX - startX;
        posY = e.touches[0].clientY - startY;

        updateTransform();
    }

    if (e.touches.length === 2) {
        const distance = getDistance(e.touches[0], e.touches[1]);

        if (lastDistance) {
            const diff = distance - lastDistance;

            const zoomSpeed = 0.01;
            scale += diff * zoomSpeed;

            scale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));

            updateTransform();
        }

        lastDistance = distance;
    }
}, { passive: false });

mapWrapper?.addEventListener("touchend", () => {
    isDragging = false;
    lastDistance = null;
});


function getDistance(touch1, touch2) {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
}


// NOM LORS DU SURVOLE


lieux.forEach(lieu => {

    lieu.addEventListener("mouseenter", () => {
        const title = lieu.dataset.title || "";

        tooltip.textContent = title;
        tooltip.classList.remove("hidden");
    });

    lieu.addEventListener("mousemove", (e) => {
        tooltip.style.left = e.clientX + "px";
        tooltip.style.top = e.clientY + "px";
    });

    lieu.addEventListener("mouseleave", () => {
        tooltip.classList.add("hidden");
    });

    let tapTimeout;

    lieu.addEventListener("touchstart", (e) => {
        const title = lieu.dataset.title || "";

        tooltip.textContent = title;
        tooltip.classList.remove("hidden");

        const touch = e.touches[0];
        tooltip.style.left = touch.clientX + "px";
        tooltip.style.top = touch.clientY + "px";

        tapTimeout = setTimeout(() => {
            tooltip.classList.add("hidden");
        }, 1200);
    });

    lieu.addEventListener("touchend", () => {
        clearTimeout(tapTimeout);
        tooltip.classList.add("hidden");
    });
});


// FILTRES

function toggleType(type, visible) {
    document.querySelectorAll(`svg a[data-type^="${type}"]`)
        .forEach(a => {

            a.querySelectorAll("path").forEach(p => {
                p.classList.toggle("hidden-filter", !visible);
            });

            a.style.pointerEvents = visible ? "auto" : "none";
        });
}

const btnLieux = document.getElementById("toggle-lieux");
const btnZones = document.getElementById("toggle-zones");
const btnRoutes = document.getElementById("toggle-routes");

let lieuxVisible = false;
let zonesVisible = false;
let routesVisible = false;

toggleType("lieu", lieuxVisible);
toggleType("zone", zonesVisible);
toggleType("route", routesVisible);

btnLieux.addEventListener("click", () => {
    lieuxVisible = !lieuxVisible;
    toggleType("lieu", lieuxVisible);
    btnLieux.textContent = lieuxVisible ? "Lieux ON" : "Lieux OFF";
});

btnZones.addEventListener("click", () => {
    zonesVisible = !zonesVisible;
    toggleType("zone", zonesVisible);
    btnZones.textContent = zonesVisible ? "Zones ON" : "Zones OFF";
});

btnRoutes.addEventListener("click", () => {
    routesVisible = !routesVisible;
    toggleType("route", routesVisible);
    btnRoutes.textContent = routesVisible ? "Routes Impériales ON" : "Routes Impériales OFF";
});

btnLieux.textContent = lieuxVisible ? "Lieux ON" : "Lieux OFF";
btnZones.textContent = zonesVisible ? "Zones ON" : "Zones OFF";
btnRoutes.textContent = routesVisible ? "Routes Impériales ON" : "Routes Impériales OFF";