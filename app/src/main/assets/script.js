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
                const result = await worker.recognize(image);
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



/* =====================================
   COLOURED STAR BOOKMARK SYSTEM
===================================== */

const starStorageKey = "ZBC_COLOURED_STARS_V1";

const starColours = {
    Blue: "#2878c8",
    Green: "#299b68",
    Red: "#df4545",
    Yellow: "#d69b32",
    Purple: "#8756c5",
    Orange: "#e67e22",
    Pink: "#df65a6"
};

let starredPages = {};

try {
    starredPages = JSON.parse(
        localStorage.getItem(starStorageKey) || "{}"
    );

    if (
        !starredPages ||
        typeof starredPages !== "object" ||
        Array.isArray(starredPages)
    ) {
        starredPages = {};
    }
} catch (error) {
    starredPages = {};
}

function saveStarredPages() {
    localStorage.setItem(
        starStorageKey,
        JSON.stringify(starredPages)
    );
}

function choosePageStar(pageNumber) {

    const choices =
        "Choose star colour:\n\n" +
        "1. Blue\n" +
        "2. Green\n" +
        "3. Red\n" +
        "4. Yellow\n" +
        "5. Purple\n" +
        "6. Orange\n" +
        "7. Pink\n\n" +
        "0. Remove star";

    const choice = prompt(choices);

    if (choice === null) return;

    const colours = Object.keys(starColours);

    if (choice.trim() === "0") {
        delete starredPages[String(pageNumber)];
    } else {
        const index = Number(choice) - 1;

        if (
            !Number.isInteger(Number(choice)) ||
            index < 0 ||
            index >= colours.length
        ) {
            alert("Please choose a number from 0 to 7.");
            return;
        }

        starredPages[String(pageNumber)] =
            colours[index];
    }

    saveStarredPages();

    if (
        typeof currentSection !== "undefined" &&
        currentSection === "Highlighted"
    ) {
        renderHighlightedGroups();
    }

    if (typeof searchPages === "function") {
        searchPages();
    }
}


/* AUTOMATIC HIGHLIGHTED COLOUR GROUPS */

function renderHighlightedGroups() {

    const list = document.getElementById(
        "highlightedCollectionsList"
    );

    if (!list) return;

    list.innerHTML = "";

    Object.entries(starColours).forEach(([colour, hex]) => {

        const group = document.createElement("div");

        group.className = "collection-item";
        group.style.borderLeft = "5px solid " + hex;

        const heading = document.createElement("h4");
        heading.textContent = "★ " + colour;
        heading.style.color = hex;

        group.appendChild(heading);

        const savedPages = Object.keys(starredPages)
            .filter(number => starredPages[number] === colour);

        if (savedPages.length === 0) {

            const empty = document.createElement("p");
            empty.textContent = "No pages yet.";
            group.appendChild(empty);

        } else {

            savedPages.forEach(number => {

                const page = pages.find(item =>
                    String(item.number) === String(number)
                );

                const row = document.createElement("div");
                row.className = "history-item";

                const title = document.createElement("strong");
                title.textContent = "Page " + number;

                row.appendChild(title);

                const addButton = document.createElement("button");
                addButton.type = "button";
                addButton.textContent = "Add to Noted";

                addButton.addEventListener("click", function () {

                    const notedFiles = collections.filter(file =>
                        file.section === "Noted"
                    );

                    if (notedFiles.length === 0) {
                        alert("Please create a Noted file first.");
                        return;
                    }

                    const fileChoices = notedFiles.map(
                        (file, index) =>
                            (index + 1) + ". " + file.name
                    ).join("\n");

                    const answer = prompt(
                        "Choose a Noted file:\n\n" +
                        fileChoices +
                        "\n\nEnter file number:"
                    );

                    if (answer === null) return;

                    const selectedIndex = Number(answer) - 1;

                    if (
                        !Number.isInteger(Number(answer)) ||
                        selectedIndex < 0 ||
                        selectedIndex >= notedFiles.length
                    ) {
                        alert("Invalid file number.");
                        return;
                    }

                    const selectedFile = notedFiles[selectedIndex];

                    if (!Array.isArray(selectedFile.pages)) {
                        selectedFile.pages = [];
                    }

                    if (!selectedFile.pages.some(saved =>
                        String(saved) === String(number)
                    )) {
                        selectedFile.pages.push(String(number));
                        saveCollections();
                    }

                    alert("Page added to " + selectedFile.name);
                });

                row.appendChild(addButton);

                if (page && page.image) {

                    const viewButton = document.createElement("button");
                    viewButton.type = "button";
                    viewButton.textContent = "View Image";

                    viewButton.addEventListener("click", function () {
                        zoomImage(page.image, "");
                    });

                    row.appendChild(viewButton);
                }

                group.appendChild(row);
            });
        }

        list.appendChild(group);
    });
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

        // OCR IMAGE TEXT SEARCH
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


    // DISPLAY SEARCH RESULTS WITH COLOURED STARS

    
    // DISPLAY SEARCH RESULTS WITH COLOURED STARS

    document.getElementById("results").innerHTML =
        matches.slice(0, 50).map(page => {

            const savedColour =
                starredPages[String(page.number)];

            const starColour =
                savedColour && starColours[savedColour]
                    ? starColours[savedColour]
                    : "#999999";

            const starSymbol =
                savedColour ? "★" : "☆";

            return `
                <div class="result">

                    <h3>
                        ZBC. ${page.number}

                        <button
                            type="button"
                            class="star-page"
                            data-page="${page.number}"
                            style="
                                position: relative;
                                z-index: 10;
                                pointer-events: auto;
                                color: ${starColour};
                                background: none;
                                border: none;
                                font-size: 25px;
                                cursor: pointer;
                            ">
                            ${starSymbol}
                        </button>

                    </h3>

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
            `;
        }).join("") || "No results found";


    // VIEW IMAGE BUTTON

    document.querySelectorAll(".view-image").forEach(button => {

        button.addEventListener("click", () => {

            zoomImage(
                decodeURIComponent(button.dataset.image),
                q
            );

        });

    });


    // // COLOURED STAR CLICK HANDLER

const resultsBox = document.getElementById("results");

resultsBox.onclick = function(event) {

    const starButton = event.target.closest(".star-page");

    if (!starButton) return;

    event.preventDefault();

    choosePageStar(starButton.dataset.page);
};



    // VIEW IMAGE BUTTON

    document.querySelectorAll(".view-image").forEach(button => {

        button.addEventListener("click", () => {

            zoomImage(
                decodeURIComponent(button.dataset.image),
                q
            );

        });

    });


    // COLOURED STAR BUTTON

    
    
    
   document.querySelectorAll(".star-page").forEach(button => {

    button.addEventListener("click", function (event) {

        event.preventDefault();

        alert("Star button clicked!");

        choosePageStar(this.dataset.page);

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




/* =====================================
   TEDIM SEARCH APP - SEPARATE SIDEBAR SECTIONS
===================================== */

const collectionStorageKey = "ZBC_MY_FILES_V1";
const historyStorageKey = "ZBC_SEARCH_HISTORY_V1";

let collections = [];

console.log("ALL SAVED FILES:", collections);

let currentSection = "";


/* LOAD EXISTING FILES */

try {
    collections = JSON.parse(
        localStorage.getItem(collectionStorageKey) || "[]"
    );

    if (!Array.isArray(collections)) collections = [];

} catch (error) {
    collections = [];
}


/* SAVE FILES */

function saveCollections() {
    localStorage.setItem(
        collectionStorageKey,
        JSON.stringify(collections)
    );
}


/* LOAD SEARCH HISTORY */

let searchHistory = [];

try {
    searchHistory = JSON.parse(
        localStorage.getItem(historyStorageKey) || "[]"
    );

    if (!Array.isArray(searchHistory)) searchHistory = [];

} catch (error) {
    searchHistory = [];
}


/* SAVE SEARCH HISTORY */

function saveSearchHistory() {
    localStorage.setItem(
        historyStorageKey,
        JSON.stringify(searchHistory)
    );
}


/* SIDEBAR ELEMENTS */

const sideNav = document.getElementById("sideNav");
const navOverlay = document.getElementById("navOverlay");
const openNav = document.getElementById("openNav");
const closeNav = document.getElementById("closeNav");
const sidebarMenu = document.getElementById("sidebarMenu");
const sectionContent = document.getElementById("sectionContent");
const backToMenu = document.getElementById("backToMenu");


/* SECTION PANELS */

const sectionPanels = {
    "Search": "searchPanel",
    "History": "historyPanel",
    "Book Remark": "bookRemarkPanel",
    "Noted": "notedPanel",
    "Highlighted": "highlightedPanel",
    "Setting": "settingPanel",
    "Text Appearance": "textAppearancePanel",
    "About": "aboutPanel"
};


/* OPEN AND CLOSE SIDEBAR */

if (openNav) {
    openNav.addEventListener("click", function () {
        sideNav.classList.add("active");
        navOverlay.classList.add("active");
    });
}

function closeSidebar() {
    sideNav.classList.remove("active");
    navOverlay.classList.remove("active");
}

if (closeNav) {
    closeNav.addEventListener("click", closeSidebar);
}

if (navOverlay) {
    navOverlay.addEventListener("click", closeSidebar);
}


/* SHOW ONLY THE SELECTED SECTION */

function showSection(section) {

    currentSection = section;

    sidebarMenu.hidden = true;
    sectionContent.hidden = false;

    Object.values(sectionPanels).forEach(id => {
        const panel = document.getElementById(id);

        if (panel) panel.hidden = true;
    });

    const panelId = sectionPanels[section];
    const selectedPanel = document.getElementById(panelId);

    if (selectedPanel) selectedPanel.hidden = false;

    const sectionTitle = document.getElementById("sectionTitle");

    if (sectionTitle) {
        sectionTitle.textContent = section;
    }

    if (section === "Book Remark") {
        renderSectionFiles(
            "Book Remark",
            "bookRemarkCollectionsList"
        );
    }

    if (section === "Noted") {
        renderSectionFiles(
            "Noted",
            "notedCollectionsList"
        );
    }

    if (section === "Highlighted") {
    renderHighlightedGroups();
}

    if (section === "History") {
        renderHistory();
    }
}


/* MENU BUTTONS */

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", function () {
        showSection(this.dataset.section);
    });

});


/* BACK TO MENU */

if (backToMenu) {

    backToMenu.addEventListener("click", function () {

        Object.values(sectionPanels).forEach(id => {
            const panel = document.getElementById(id);

            if (panel) panel.hidden = true;
        });

        sectionContent.hidden = true;
        sidebarMenu.hidden = false;

    });
}


/* SEARCH SECTION */

const openMainSearch = document.getElementById("openMainSearch");

if (openMainSearch) {

    openMainSearch.addEventListener("click", function () {

        closeSidebar();

        document.getElementById("search").focus();

    });
}


/* CREATE FILE - EACH SECTION HAS ITS OWN BUTTON */

function createFileForSection(section, listId) {

    const list = document.getElementById(listId);

    if (!list) return;

    list.innerHTML = `
        <div class="file-form">

            <h3>Create New File</h3>

            <input
                type="text"
                id="newFileName"
                placeholder="Enter file name"
            >

            <select id="newFileColor">
                <option value="#2878c8">Blue</option>
                <option value="#299b68">Green</option>
                <option value="#df4545">Red</option>
                <option value="#d69b32">Yellow</option>
                <option value="#8756c5">Purple</option>
                <option value="#e67e22">Orange</option>
                <option value="#df65a6">Pink</option>
            </select>

            <button type="button" id="saveNewFile">
                Save File
            </button>

            <button type="button" id="cancelNewFile">
                Cancel
            </button>

        </div>
    `;

    document.getElementById("saveNewFile")
        .addEventListener("click", function () {

            const name = document
                .getElementById("newFileName")
                .value.trim();

            const color = document
                .getElementById("newFileColor")
                .value;

            if (!name) {
                alert("Please enter a file name.");
                return;
            }

            collections.push({
                id: Date.now().toString() +
                    Math.random().toString(16).slice(2),

                section: section,
                name: name,
                color: color,
                pages: []
            });

            saveCollections();

            renderSectionFiles(section, listId);
        });

    document.getElementById("cancelNewFile")
        .addEventListener("click", function () {

            renderSectionFiles(section, listId);

        });
}


/* CONNECT THE THREE CREATE FILE BUTTONS */

const createCollection = document.getElementById("createCollection");
const createNotedFile = document.getElementById("createNotedFile");
const createHighlightedFile = document.getElementById("createHighlightedFile");

if (createCollection) {
    createCollection.addEventListener("click", function () {
        createFileForSection(
            "Book Remark",
            "bookRemarkCollectionsList"
        );
    });
}

if (createNotedFile) {
    createNotedFile.addEventListener("click", function () {
        createFileForSection(
            "Noted",
            "notedCollectionsList"
        );
    });
}

if (createHighlightedFile) {
    createHighlightedFile.addEventListener("click", function () {
        createFileForSection(
            "Highlighted",
            "highlightedCollectionsList"
        );
    });
}


/* DISPLAY FILES FOR ONE SECTION ONLY */

function renderSectionFiles(section, listId) {

    const list = document.getElementById(listId);

    if (!list) return;

    list.innerHTML = "";

    const sectionFiles = collections.filter(file =>
        file.section === section
    );

    if (sectionFiles.length === 0) {

        list.innerHTML =
            "<p>No files yet. Create your first file.</p>";

        return;
    }

    sectionFiles.forEach(file => {

        if (!Array.isArray(file.pages)) {
            file.pages = [];
        }

        const item = document.createElement("div");

        item.className = "collection-item";

        item.style.borderLeftColor =
            file.color || "#2878c8";

        item.innerHTML = `
            <div class="collection-item-title">
                ${escapeHTML(file.name)}
            </div>

            <div class="collection-item-pages">
                Pages: ${file.pages.length
                    ? file.pages.join(", ")
                    : "No pages yet"}
            </div>

            <div class="collection-actions">

                <button type="button" data-action="view">
                    View Pages
                </button>

                <button type="button" data-action="add">
                    Add Pages
                </button>

                <button type="button" data-action="rename">
                    Rename
                </button>

                <button type="button" data-action="color">
                    Change Colour
                </button>

                <button type="button" data-action="delete">
                    Delete
                </button>

            </div>
        `;

        item.querySelectorAll("button").forEach(button => {

            button.addEventListener("click", function () {

                handleFileAction(
                    file.id,
                    this.dataset.action,
                    section,
                    listId
                );

            });

        });

        list.appendChild(item);

    });
}


/* FILE ACTIONS */

function handleFileAction(id, action, section, listId) {

    const file = collections.find(item => item.id === id);

    if (!file) return;

    if (!Array.isArray(file.pages)) {
        file.pages = [];
    }


    /* VIEW PAGES */

    if (action === "view") {

        if (!file.pages.length) {
            alert("This file has no pages yet.");
            return;
        }

        const pageList = file.pages.map(number => {

            const page = pages.find(item =>
                String(item.number) === String(number)
            );

            return page
                ? number + " - " + page.words.join(" ")
                : number;

        });

        const selected = prompt(
            "Pages in " + file.name +
            "\n\n" + pageList.join("\n") +
            "\n\nEnter a page number to remove it, or Cancel to return."
        );

        if (selected !== null && selected.trim()) {

            file.pages = file.pages.filter(number =>
                String(number) !== selected.trim()
            );

            saveCollections();

            renderSectionFiles(section, listId);
        }
    }


    /* ADD PAGES */

    if (action === "add") {

        const numbers = prompt(
            "Enter page numbers separated by commas.\nExample: 5, 20, 54"
        );

        if (!numbers) return;

        const numberList = numbers.split(",")
            .map(number => number.trim())
            .filter(number => number !== "");

        numberList.forEach(number => {

            const pageExists = pages.some(page =>
                String(page.number) === number
            );

            const alreadySaved = file.pages.some(saved =>
                String(saved) === number
            );

            if (pageExists && !alreadySaved) {
                file.pages.push(number);
            }

        });

        saveCollections();

        renderSectionFiles(section, listId);
    }


    /* RENAME */

    if (action === "rename") {

        const newName = prompt(
            "Enter new file name:",
            file.name
        );

        if (newName && newName.trim()) {

            file.name = newName.trim();

            saveCollections();

            renderSectionFiles(section, listId);
        }
    }


    /* CHANGE COLOUR */

    if (action === "color") {

        const newColor = prompt(
            "Enter colour:\nblue, green, red, yellow, purple, orange, pink, gray",
            file.color
        );

        if (newColor && newColor.trim()) {

            const colorMap = {
                blue: "#2878c8",
                green: "#299b68",
                red: "#df4545",
                yellow: "#d69b32",
                purple: "#8756c5",
                orange: "#e67e22",
                pink: "#df65a6",
                gray: "#777777"
            };

            file.color =
                colorMap[newColor.trim().toLowerCase()] ||
                newColor.trim();

            saveCollections();

            renderSectionFiles(section, listId);
        }
    }


    /* DELETE FILE */

    if (action === "delete") {

        if (confirm("Delete file '" + file.name + "'?")) {

            collections = collections.filter(item =>
                item.id !== id
            );

            saveCollections();

            renderSectionFiles(section, listId);
        }
    }
}


/* SEARCH HISTORY */

function addSearchHistory(value) {

    const query = value.trim();

    if (!query) return;

    searchHistory = searchHistory.filter(item =>
        item.toLowerCase() !== query.toLowerCase()
    );

    searchHistory.unshift(query);

    searchHistory = searchHistory.slice(0, 100);

    saveSearchHistory();
}


/* SAVE SEARCH WHEN ENTER IS PRESSED */

const searchInput = document.getElementById("search");

if (searchInput) {

    searchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            addSearchHistory(this.value);
        }

    });
}


/* DISPLAY HISTORY */

function renderHistory() {

    const list = document.getElementById("historyList");

    if (!list) return;

    list.innerHTML = "";

    if (searchHistory.length === 0) {

        list.innerHTML = "<p>No search history yet.</p>";

        return;
    }

    searchHistory.forEach(query => {

        const item = document.createElement("div");

        item.className = "history-item";
        item.textContent = query;

        item.addEventListener("click", function () {

            const search = document.getElementById("search");

            search.value = query;

            search.dispatchEvent(new Event("input"));

            closeSidebar();
        });

        list.appendChild(item);

    });
}


/* CLEAR HISTORY */

const clearHistory = document.getElementById("clearHistory");

if (clearHistory) {

    clearHistory.addEventListener("click", function () {

        if (confirm("Clear all search history?")) {

            searchHistory = [];

            saveSearchHistory();

            renderHistory();
        }

    });
}


/* DARK MODE SETTING */

const darkModeToggle =
    document.getElementById("darkModeToggle");

if (darkModeToggle) {

    darkModeToggle.checked =
        localStorage.getItem("ZBC_DARK_MODE") === "true";

    function applyDarkMode(enabled) {

        document.body.style.background =
            enabled ? "#17212e" : "#f0f3f8";

        document.body.style.color =
            enabled ? "#ffffff" : "#172b46";

        document.querySelectorAll(
            ".result, .stat, .side-nav, .collection-item"
        ).forEach(element => {

            element.style.background =
                enabled ? "#263648" : "";

            element.style.color =
                enabled ? "#ffffff" : "";

        });

        localStorage.setItem(
            "ZBC_DARK_MODE",
            enabled
        );
    }

    applyDarkMode(darkModeToggle.checked);

    darkModeToggle.addEventListener("change", function () {

        applyDarkMode(this.checked);

    });
}


/* TEXT APPEARANCE SETTINGS */

const fontSizeControl =
    document.getElementById("fontSizeControl");

const fontStyleControl =
    document.getElementById("fontStyleControl");


/* FONT SIZE */

if (fontSizeControl) {

    fontSizeControl.value =
        localStorage.getItem("ZBC_FONT_SIZE") || "16px";

    document.querySelector(".container").style.fontSize =
        fontSizeControl.value;

    fontSizeControl.addEventListener("change", function () {

        document.querySelector(".container").style.fontSize =
            this.value;

        localStorage.setItem(
            "ZBC_FONT_SIZE",
            this.value
        );

    });
}


/* FONT STYLE */

if (fontStyleControl) {

    fontStyleControl.value =
        localStorage.getItem("ZBC_FONT_STYLE") || "Arial";

    document.querySelector(".container").style.fontFamily =
        fontStyleControl.value;

    fontStyleControl.addEventListener("change", function () {

        document.querySelector(".container").style.fontFamily =
            this.value;

        localStorage.setItem(
            "ZBC_FONT_STYLE",
            this.value
        );

    });
}


/* HTML ESCAPE */

function escapeHTML(text) {

    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
