
let pages = [];


// LOAD TEDIM PAGES
async function loadPages() {
    try {
        const response = await fetch("./data/pages.json");

        if (!response.ok) {
            throw new Error("Cannot load JSON: " + response.status);
        }

        const jsonText = await response.text();

        // FIX INVISIBLE SPACES
        pages = JSON.parse(
            jsonText.replace(/\u00A0/g, " ")
        );

        // LOAD SAVED OCR TEXT
        pages.forEach(page => {
            try {
                page.ocr = localStorage.getItem(
                    "ZBC_OCR_CHIN_V2_" + page.number
                ) || "";
            } catch (error) {
                page.ocr = "";
            }
        });

        searchPages();

        // START OCR IMAGE SCANNING
        scanImages();

    } catch (error) {
        console.error("Loading error:", error);

        document.getElementById("results").textContent =
            "Cannot load pages.json. Check JSON format and file location.";
    }
}



// OCR SCAN ALL IMAGES AND SAVE TEXT
async function scanImages() {

    if (typeof Tesseract === "undefined") {
        console.log("OCR library not loaded.");
        return;
    }

    let worker;

    try {
        worker = await Tesseract.createWorker("eng");

        let scanned = 0;

        for (let page of pages) {

            // SKIP ALREADY SCANNED IMAGES
            if (page.ocr && page.ocr.trim() !== "") {
                continue;
            }

            if (!page.image) continue;

            try {

                // LOAD IMAGE USING ITS FULL PATH
                const image = new Image();

                image.src = new URL(
                    page.image,
                    document.baseURI
                ).href;

                await new Promise((resolve, reject) => {
                    image.onload = resolve;
                    image.onerror = reject;
                });

                // READ TEXT FROM IMAGE
                console.log("OCR RESULT:", result);
console.log("OCR WORDS:", result.data.words);
console.log("SEARCH WORD:", searchWord);

                page.ocr = result.data.text
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, "");

                // SAVE RECOGNISED TEXT
                localStorage.setItem(
                    "ZBC_OCR_CHIN_V2_" + page.number,
                    page.ocr
                );

                scanned++;

                console.log(
                    "OCR completed page:",
                    page.number
                );

                searchPages();

            } catch (error) {

                console.log(
                    "OCR error on page:",
                    page.number,
                    error
                );
            }
        }

        console.log("OCR scanning completed!");

    } catch (error) {

        console.error("OCR scanning error:", error);

    } finally {

        if (worker) {
            await worker.terminate();
        }
    }
}



// SEARCH BY NUMBER OR WORD

function searchPages() {
    const q = document.getElementById("search")
        .value.trim().toLowerCase();

    const searchText = q.replace(/[^a-z0-9]/g, "");


function highlightWord(word) {
    const chars = [...word];
    const matched = new Set();

    const normalize = text =>
        text.toLowerCase()
            .replace(/[^a-z0-9]/g, "");

    const target = normalize(searchText);

    if (!target) return escapeHTML(word);

    // BUILD NORMALIZED TEXT AND CHARACTER POSITIONS
    let source = "";
    let positions = [];

    chars.forEach((char, index) => {
        const clean = normalize(char);

        for (const letter of clean) {
            source += letter;
            positions.push(index);
        }
    });

    // 1. HIGHLIGHT ALL COMPLETE MATCHES
    let pos = 0;

    while ((pos = source.indexOf(target, pos)) !== -1) {
        for (let i = pos; i < pos + target.length; i++) {
            matched.add(positions[i]);
        }

        pos++;
    }

    // 2. PARTIAL SPELLING MATCH
    if (matched.size === 0) {
        let searchIndex = 0;
        let partial = [];

        for (let i = 0; i < source.length; i++) {
            if (
                searchIndex < target.length &&
                source[i] === target[searchIndex]
            ) {
                partial.push(positions[i]);
                searchIndex++;
            }
        }

        if (searchIndex === target.length) {
            partial.forEach(index => matched.add(index));
        }
    }

    // 3. DISPLAY HIGHLIGHT
    return chars.map((char, index) =>
        matched.has(index)
            ? `<mark>${escapeHTML(char)}</mark>`
            : escapeHTML(char)
    ).join("");
}




function escapeHTML(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}


const matches = pages.map(page => {

    const number = String(page.number).toLowerCase();

    const words = page.words.join(" ")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    // NEW: OCR IMAGE TEXT SEARCH
    const ocrText = (page.ocr || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    let score = 0;

    if (number.includes(q)) score += 100;

    if (words === searchText) score += 1000;
    else if (words.includes(searchText)) score += 500;

    // OCR MATCH FROM PAGE IMAGE
    if (searchText && ocrText.includes(searchText)) {
        score += 400;
    }

    let index = 0;

    for (const letter of words) {
        if (
            index < searchText.length &&
            letter === searchText[index]
        ) {
            index++;
        }
    }

    score += index * 10;

    return { page, score };
})
.filter(item => item.score > 0)
.sort((a, b) => b.score - a.score)
.map(item => item.page);


    document.getElementById("found").textContent =
        matches.length;

    document.getElementById("results").innerHTML =
        matches.slice(0, 50).map(page => `
            <div class="result">
                <h3>ZBC. ${page.number}</h3>
                <p>
                    ${page.words.map(word =>
                        `<div class="word-line">${highlightWord(word)}</div>`
                    ).join("")}
                </p>

                ${page.image ? `
                    <button
                        type="button"
                        class="view-image"
                        data-image="${encodeURIComponent(page.image)}">
                        View Image
                    </button>
                ` : ""}
            </div>
        `).join("") || "No results found";

    document.querySelectorAll(".view-image").forEach(button => {
        button.addEventListener("click", () => {
            zoomImage(decodeURIComponent(button.dataset.image), q);
        });
    });
}


document.getElementById("clearSearch").addEventListener("click", function () {
    const search = document.getElementById("search");

    search.value = "";
    search.dispatchEvent(new Event("input"));
    search.focus();
});



async function zoomImage(src, searchWord = "") {

    const viewer = document.createElement("div");

    viewer.className = "image-viewer";

    viewer.innerHTML = `
        <button class="close-image" type="button">✕</button>

        <img class="zoom-picture" src="${src}" alt="Page image">

        <svg class="highlight-overlay"
             xmlns="http://www.w3.org/2000/svg">
        </svg>
    `;

    document.body.appendChild(viewer);

    const img = viewer.querySelector(".zoom-picture");
    const overlay = viewer.querySelector(".highlight-overlay");
    const closeBtn = viewer.querySelector(".close-image");

    closeBtn.addEventListener("click", () => viewer.remove());

    let scale = 1;
    let startScale = 1;
    let startDistance = 0;

    let posX = 0;
    let posY = 0;
    let startX = 0;
    let startY = 0;

    function normalize(text) {
        return text.toLowerCase().replace(/[^a-z0-9]/g, "");
    }

    // OCR AND HIGHLIGHT SEARCH WORD
    img.onload = async function () {

        if (typeof Tesseract === "undefined") return;

        try {
            const worker = await Tesseract.createWorker("eng");

            const result = await worker.recognize(img);

            const words = result.data.words || [];

            overlay.setAttribute(
                "viewBox",
                `0 0 ${img.naturalWidth} ${img.naturalHeight}`
            );

            overlay.setAttribute(
                "preserveAspectRatio",
                "xMidYMid meet"
            );
            
            const target = normalize(searchWord);
           console.log("SEARCH:", target);
console.log("OCR WORD COUNT:", words.length);
console.log("IMAGE SIZE:", img.naturalWidth, img.naturalHeight);
console.log("OVERLAY:", overlay);

overlay.innerHTML = "";

words.forEach(word => {

    const text = normalize(word.text);

if (target && text.includes(target)) {

    console.log("MATCH FOUND:", word.text, word.bbox);

    const b = word.bbox;

    const rect = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
    );

        rect.setAttribute("x", b.x0);
        rect.setAttribute("y", b.y0);
        rect.setAttribute("width", b.x1 - b.x0);
        rect.setAttribute("height", b.y1 - b.y0);

        rect.setAttribute("fill", "#ffff00");
        rect.setAttribute("fill-opacity", "0.55");
        rect.setAttribute("stroke", "orange");
        rect.setAttribute("stroke-width", "3");

        overlay.appendChild(rect);
       console.log("RECT ADDED:", rect.outerHTML);
console.log("TOTAL HIGHLIGHTS:", overlay.children.length);
    }
});

            

            await worker.terminate();

        } catch (error) {
            console.log("Image OCR error:", error);
        }
    };

    if (img.complete) {
        img.onload();
    }

    function distance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;

        return Math.sqrt(dx * dx + dy * dy);
    }

    function updateImage() {

        const maxX = (img.offsetWidth * (scale - 1)) / 2;
        const maxY = (img.offsetHeight * (scale - 1)) / 2;

        posX = Math.max(-maxX, Math.min(maxX, posX));
        posY = Math.max(-maxY, Math.min(maxY, posY));

        const transform =
            `translate(${posX}px, ${posY}px) scale(${scale})`;

        img.style.transform = transform;
        overlay.style.transform = transform;
    }

    viewer.addEventListener("touchstart", function(e) {

        if (e.target !== img) return;

        if (e.touches.length === 2) {
            e.preventDefault();

            startDistance = distance(e.touches);
            startScale = scale;
        }

        if (e.touches.length === 1) {
            startX = e.touches[0].clientX - posX;
            startY = e.touches[0].clientY - posY;
        }

    }, { passive: false });

    viewer.addEventListener("touchmove", function(e) {

        if (e.target !== img) return;

        e.preventDefault();

        if (e.touches.length === 2 && startDistance > 0) {

            scale = Math.min(
                6,
                Math.max(1, startScale * distance(e.touches) / startDistance)
            );

            updateImage();
        }

        if (e.touches.length === 1 && scale > 1) {

            posX = e.touches[0].clientX - startX;
            posY = e.touches[0].clientY - startY;

            updateImage();
        }

    }, { passive: false });

    viewer.addEventListener("touchend", function() {

        if (scale <= 1) {
            scale = 1;
            posX = 0;
            posY = 0;
            updateImage();
        }

        startDistance = 0;
    });

    viewer.addEventListener("click", function(e) {
        if (e.target === viewer) viewer.remove();
    });

    img.addEventListener("dblclick", function() {

        scale = 1;
        posX = 0;
        posY = 0;

        updateImage();
    });
}


// SEARCH INPUT
document.getElementById("search")
    .addEventListener("input", searchPages);


// START APP
loadPages();
