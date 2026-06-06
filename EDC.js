const provinces = document.querySelectorAll("svg a");
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popup-title");
const popupDesc = document.getElementById("popup-desc");
const popupLinks = document.getElementById("popup-links");
const closeBtn = document.getElementById("close");
const tooltip = document.getElementById("tooltip");

//
// ========================
// POPUP
// ========================
//

provinces.forEach(province => {

    let moved = false;

    province.addEventListener("touchstart", function () {
        moved = false;
    }, { passive: true });

    province.addEventListener("touchmove", function () {
        moved = true;
    }, { passive: true });

    province.addEventListener("touchend", function (e) {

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

    // PC CLICK NORMAL
    province.addEventListener("click", function(e) {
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
         mapWrapper.style.transform =
             `translate(${posX}px, ${posY}px) scale(${scale})`;
     }

//  Zoom molette PC
     mapWrapper.addEventListener("wheel", (e) => {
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


//  Déplacement souris départ
     mapWrapper.addEventListener("mousedown", (e) => {
         isDragging = true;
         startX = e.clientX - posX;
         startY = e.clientY - posY;
         mapWrapper.style.cursor = "grabbing";
     });


//  Déplacement souris 
     window.addEventListener("mousemove", (e) => {
         if (!isDragging) return;
     
         posX = e.clientX - startX;
         posY = e.clientY - startY;
     
         updateTransform();
     });


//  Fin du drag 
     window.addEventListener("mouseup", () => {
         isDragging = false;
         mapWrapper.style.cursor = "grab";
     });

// Mobile déplacement 1 doigt
     mapWrapper.addEventListener("touchstart", (e) => {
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


// Mobile Mouvement
     mapWrapper.addEventListener("touchmove", (e) => {
         e.preventDefault();
     
         // 👆 drag 1 doigt
         if (e.touches.length === 1 && isDragging) {
             posX = e.touches[0].clientX - startX;
             posY = e.touches[0].clientY - startY;
     
             updateTransform();
         }
     
         // 🤏 pinch zoom 2 doigts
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

// fin touché
     mapWrapper.addEventListener("touchend", () => {
         isDragging = false;
         lastDistance = null;
     });

   function getDistance(touch1, touch2) {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
}  

// NOM SURVOLE //

provinces.forEach(province => {

    province.addEventListener("mouseenter", () => {
        const title = province.dataset.title || "";

        tooltip.textContent = title;
        tooltip.classList.remove("hidden");
    });

    province.addEventListener("mousemove", (e) => {
        tooltip.style.left = e.clientX + "px";
        tooltip.style.top = e.clientY + "px";
    });

    province.addEventListener("mouseleave", () => {
        tooltip.classList.add("hidden");
    });

    let tapTimeout;

    province.addEventListener("touchstart", (e) => {
        const title = province.dataset.title || "";

        tooltip.textContent = title;
        tooltip.classList.remove("hidden");

        const touch = e.touches[0];
        tooltip.style.left = touch.clientX + "px";
        tooltip.style.top = touch.clientY + "px";

        tapTimeout = setTimeout(() => {
            tooltip.classList.add("hidden");
        }, 1200);
    });

    province.addEventListener("touchend", () => {
    clearTimeout(tapTimeout);
    tooltip.classList.add("hidden");
});
});

// FILTRE //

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
const btnProvinces = document.getElementById("toggle-provinces");
const btnRoutes = document.getElementById("toggle-routes");

// cachés au départ
let lieuxVisible = false;
let provincesVisible = false;
let routesVisible = false;

// appliquer l’état initial au chargement
toggleType("lieu", lieuxVisible);
toggleType("province", provincesVisible);
toggleType("route", routesVisible);

btnLieux.addEventListener("click", () => {
    lieuxVisible = !lieuxVisible;

    toggleType("lieu", lieuxVisible);

    btnLieux.textContent = lieuxVisible ? "Lieux ON" : "Lieux OFF";
});

btnProvinces.addEventListener("click", () => {
    provincesVisible = !provincesVisible;

    toggleType("province", provincesVisible);

    btnProvinces.textContent = provincesVisible ? "Provinces ON" : "Provinces OFF";
});

btnRoutes.addEventListener("click", () => {
    routesVisible = !routesVisible;

    toggleType("route", routesVisible);

    btnRoutes.textContent = routesVisible ? "Routes Impériales ON" : "RoutesImpériales OFF";
});

// synchronisation texte boutons au chargement
btnLieux.textContent = lieuxVisible ? "Lieux ON" : "Lieux OFF";
btnProvinces.textContent = provincesVisible ? "Provinces ON" : "Provinces OFF";
btnRoutes.textContent = routesVisible ? "Routes Impériales ON" : "Routes Impériales OFF";