
// =====================================
// TEDIM SEARCH APP
// =====================================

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


// SAVE STAR COLOURS
function saveStarredPages() {
    localStorage.setItem(
        starStorageKey,
        JSON.stringify(starredPages)
    );
}




// UPDATE STAR COLOUR GLOBALLY
    
function updateStarColour(number, colour) {
    if (!starColours[colour]) return;

    starredPages[String(number)] = colour;

    try {
        localStorage.setItem(
            starStorageKey,
            JSON.stringify(starredPages)
        );
    } catch (error) {
        console.error("Cannot save star colour:", error);
        alert("Failed to save star colour.");
        return;
    }
}




// OPEN STAR COLOUR POPUP
// OPEN STAR COLOUR POPUP
function choosePageStar(pageNumber) {

    const oldPopup = document.getElementById("starColourPopup");

    if (oldPopup) {
        oldPopup.remove();
    }

    const previousBodyOverflow = document.body.style.overflow;

    const popup = document.createElement("div");
    popup.id = "starColourPopup";

    popup.style.position = "fixed";
    popup.style.inset = "0";
    popup.style.background = "rgba(0, 0, 0, 0.55)";
    popup.style.zIndex = "999999";
    popup.style.display = "flex";
    popup.style.justifyContent = "center";
    popup.style.alignItems = "center";
    popup.style.padding = "20px";

    // CLOSE POPUP AND RESTORE SCROLLING
    function closeStarPopup() {
        popup.remove();
        document.body.style.overflow = previousBodyOverflow;
    }

    // CREATE POPUP CARD
    const card = document.createElement("div");

    const darkMode = document.body.classList.contains("dark-mode");

card.style.background = darkMode ? "#263648" : "#ffffff";
card.style.color = darkMode ? "#ffffff" : "#172b46";
    card.style.width = "100%";
    card.style.maxWidth = "340px";
    card.style.maxHeight = "85vh";
    card.style.overflowY = "auto";
    card.style.padding = "22px";
    card.style.borderRadius = "15px";
    card.style.boxShadow = "0 5px 25px rgba(0,0,0,0.3)";
    card.style.boxSizing = "border-box";
    card.style.textAlign = "center";

    const title = document.createElement("h3");
    title.textContent = "Choose Star Colour";
    title.style.margin = "0 0 8px";
    card.appendChild(title);

    const description = document.createElement("p");
    description.textContent = "Select one colour for this page.";
    description.style.margin = "0 0 18px";
    description.style.fontSize = "14px";
    card.appendChild(description);

    const options = document.createElement("div");

    options.style.display = "grid";
    options.style.gridTemplateColumns = "1fr 1fr";
    options.style.gap = "10px";
    options.style.marginBottom = "18px";

    card.appendChild(options);

    const currentColour = starredPages[String(pageNumber)];

    Object.entries(starColours).forEach(([colour, hex]) => {

        const button = document.createElement("button");

        button.type = "button";
        button.style.display = "flex";
        button.style.alignItems = "center";
        button.style.gap = "9px";
        button.style.width = "100%";
        button.style.padding = "10px";
        button.style.border =
            currentColour === colour
                ? "2px solid " + hex
                : "1px solid #dddddd";
        button.style.borderRadius = "9px";
        button.style.background = darkMode ? "#17212e" : "#f0f3f8";
button.style.color = darkMode ? "#ffffff" : "#172b46";
        button.style.fontSize = "15px";
        button.style.cursor = "pointer";
        button.style.boxSizing = "border-box";

        const star = document.createElement("span");
        star.textContent = "★";
        star.style.color = hex;
        star.style.fontSize = "25px";
        button.appendChild(star);

        const name = document.createElement("span");
        name.textContent = colour;
        button.appendChild(name);

        if (currentColour === colour) {

            const check = document.createElement("span");
            check.textContent = "✓";
            check.style.marginLeft = "auto";
            check.style.color = hex;
            check.style.fontWeight = "bold";

            button.appendChild(check);
        }

        button.addEventListener("click", function () {

            starredPages[String(pageNumber)] = colour;
            saveStarredPages();

            closeStarPopup();

            if (
                typeof currentSection !== "undefined" &&
                currentSection === "Highlighted"
            ) {
                renderHighlightedGroups();
            }

            searchPages();
        });

        options.appendChild(button);
    });

    // REMOVE STAR BUTTON
    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.textContent = "Remove Star";
    removeButton.style.width = "100%";
    removeButton.style.padding = "12px";
    removeButton.style.marginBottom = "8px";
    removeButton.style.border = "none";
    removeButton.style.borderRadius = "8px";
    removeButton.style.background = "#ffe8e8";
    removeButton.style.color = "#c62828";
    removeButton.style.fontSize = "15px";
    removeButton.style.cursor = "pointer";

    removeButton.addEventListener("click", function () {

        delete starredPages[String(pageNumber)];
        saveStarredPages();

        closeStarPopup();

        if (
            typeof currentSection !== "undefined" &&
            currentSection === "Highlighted"
        ) {
            renderHighlightedGroups();
        }

        searchPages();
    });

    card.appendChild(removeButton);

    // CANCEL BUTTON
    const cancelButton = document.createElement("button");

    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";
    cancelButton.style.width = "100%";
    cancelButton.style.padding = "12px";
    cancelButton.style.border = "none";
    cancelButton.style.borderRadius = "8px";
    cancelButton.style.background = "#e8eef5";
    cancelButton.style.color = "#173b63";
    cancelButton.style.fontSize = "15px";
    cancelButton.style.cursor = "pointer";

    cancelButton.addEventListener("click", function () {

        document.body.classList.remove("book-remark-popup-open");
        closeStarPopup();
    });

    card.appendChild(cancelButton);

    popup.appendChild(card);

    // CLOSE WHEN TAPPING OUTSIDE
    popup.addEventListener("click", function(event) {

        if (event.target === popup) {
            closeStarPopup();
        }
    });

    // SHOW POPUP
    document.body.appendChild(popup);
    document.body.style.overflow = "hidden";
}



/* AUTOMATIC HIGHLIGHTED COLOUR GROUPS */


function renderHighlightedGroups(selectedColour = null) {

    const list = document.getElementById(
        "highlightedCollectionsList"
    );

    if (!list) return;

    list.innerHTML = "";

    // SHOW PAGES INSIDE SELECTED COLOUR
    if (selectedColour) {

        const hex = starColours[selectedColour];

        // COLOUR TITLE
        const heading = document.createElement("h3");
        heading.textContent = "★ " + selectedColour;
        heading.style.color = hex;

        list.appendChild(heading);

        // GET PAGES OF THIS COLOUR
        const savedPages = Object.keys(starredPages)
            .filter(number => starredPages[number] === selectedColour);

        if (savedPages.length === 0) {

            const empty = document.createElement("p");
            empty.textContent = "No pages yet.";

            list.appendChild(empty);
            return;
        }

        // DISPLAY PAGES
        savedPages.forEach(number => {

            const page = pages.find(item =>
                String(item.number) === String(number)
            );

            const row = document.createElement("div");

            row.className = "history-item highlighted-page-item";
            row.style.setProperty("--highlight-colour", hex);
            row.style.backgroundColor = hex + "18";

            // TOP ROW: PAGE NUMBER + ADD TO NOTED
            const topRow = document.createElement("div");

            topRow.style.display = "flex";
            topRow.style.alignItems = "center";
            topRow.style.justifyContent = "space-between";
            topRow.style.gap = "8px";
            topRow.style.width = "100%";
            topRow.style.marginBottom = "-3px";

            const title = document.createElement("strong");
            title.textContent = "No. " + number;

            topRow.appendChild(title);

            // BUTTON STYLE
            function styleActionButton(button, background, color) {

                button.type = "button";
                button.style.padding = "5px 10px";
                button.style.fontSize = "11px";
                button.style.lineHeight = "1.2";
                button.style.minHeight = "34px";
                button.style.borderRadius = "7px";
                button.style.border = "1px solid " + background;
                button.style.background = background;
                button.style.color = color;
                button.style.boxSizing = "border-box";
            }

            // ADD TO NOTED
            const addButton = document.createElement("button");
            addButton.style.fontSize = "13px";
addButton.style.padding = "6px 20px";
addButton.style.height = "40px";
addButton.style.width = "95px";
            addButton.textContent = "Add to Noted";

            styleActionButton(addButton, "white", hex);
            
            addButton.style.border = "1px solid " + hex;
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

            topRow.appendChild(addButton);
            row.appendChild(topRow);

            // BOTTOM ROW: VIEW IMAGE + BOOK REMARK
            const imageButtonsRow = document.createElement("div");

            imageButtonsRow.style.display = "flex";
            imageButtonsRow.style.alignItems = "center";
            imageButtonsRow.style.gap = "8px";
            imageButtonsRow.style.width = "100%";

            // VIEW IMAGE
            if (page && page.image) {

                const viewButton = document.createElement("button");

                viewButton.textContent = "View Image";

                styleActionButton(viewButton, hex, "white");

// VIEW IMAGE SIZE
viewButton.style.fontSize = "12px";
viewButton.style.padding = "4px 8px";
viewButton.style.height = "38px";
viewButton.style.width = "93px";

viewButton.style.flex = "1";

                viewButton.style.flex = "1";

                viewButton.addEventListener("click", function () {
                    zoomImage(page.image, "");
                });

                imageButtonsRow.appendChild(viewButton);
            }

            // ADD TO BOOK REMARK
            const bookRemarkButton = document.createElement("button");
           bookRemarkButton.style.fontSize = "12px";
bookRemarkButton.style.padding = "4px 8px";
bookRemarkButton.style.height = "40px";
bookRemarkButton.style.width = "93px";

            bookRemarkButton.textContent = "Add to Book Remark";

            styleActionButton(bookRemarkButton, "white", hex);
           bookRemarkButton.style.border = "1px solid " + hex;
            

            bookRemarkButton.style.flex = "1";

            bookRemarkButton.addEventListener("click", function () {

                // USE EXISTING BOOK REMARK FOLDER PICKER
                addSearchPageToBookRemark(number);

            });

            imageButtonsRow.appendChild(bookRemarkButton);

            row.appendChild(imageButtonsRow);

            list.appendChild(row);
        });

        return;
    }

    // SHOW SEVEN COLOUR GROUPS
    Object.entries(starColours).forEach(([colour, hex]) => {

        const savedPages = Object.keys(starredPages)
            .filter(number => starredPages[number] === colour);

        const group = document.createElement("div");

        group.className = "collection-item";
        group.style.borderLeft = "5px solid " + hex;
        group.style.cursor = "pointer";

        const button = document.createElement("button");

        button.type = "button";
        button.style.width = "100%";
        button.style.textAlign = "left";
        button.style.background = "transparent";
        button.style.border = "none";
        button.style.cursor = "pointer";
        button.style.padding = "8px";

        const groupHeading = document.createElement("strong");
        
       groupHeading.className = "highlighted-group-heading";
        

        groupHeading.textContent = "★ " + colour;
        groupHeading.style.color = hex;
        
       groupHeading.style.setProperty("color", hex, "important");
        

        const count = document.createElement("span");
        
       count.className = "highlighted-group-count";
        

        count.textContent = savedPages.length + " pages";
        count.style.float = "right";
        
        count.style.setProperty("color", "#666", "important");
        

        button.appendChild(groupHeading);
        button.appendChild(count);

        button.addEventListener("click", function () {
            renderHighlightedGroups(colour);
        });

        group.appendChild(button);
        list.appendChild(group);
        
        
       console.log("Highlighted colour check:", {
    colour: hex,
    starColour: groupHeading.style.color,
    countColour: count.style.color
});
        
        

    });
}








// ADD PAGE TO NOTED
function addSearchPageToNoted(pageNumber) {

    const folders = collections.filter(
        item => item.section === "Noted"
    );

    if (folders.length === 0) {
        alert("No Noted folders found.");
        return;
    }

    const choices = folders.map((folder, index) =>
        `${index + 1}. ${folder.name}`
    ).join("\n");

    const answer = prompt(
        "Choose a Noted folder:\n\n" + choices
    );

    if (answer === null) return;

    const index = Number(answer) - 1;
    const folder = folders[index];

    if (!folder) {
        alert("Invalid folder number.");
        return;
    }

    folder.pages = folder.pages || [];

    if (!folder.pages.includes(String(pageNumber))) {
        folder.pages.push(String(pageNumber));
        saveCollections();
        alert("Added to Noted.");
    } else {
        alert("This page is already in this folder.");
    }
}


// ADD PAGE TO BOOK REMARK
function addSearchPageToBookRemark(pageNumber) {

    const folders = collections.filter(
        item => item.section === "Book Remark"
    );

    if (folders.length === 0) {
        alert("No Book Remark folders found.");
        return;
    }

    const choices = folders.map((folder, index) =>
        `${index + 1}. ${folder.name}`
    ).join("\n");

    const answer = prompt(
        "Choose a Book Remark folder:\n\n" + choices
    );

    if (answer === null) return;

    const index = Number(answer) - 1;
    const folder = folders[index];

    if (!folder) {
        alert("Invalid folder number.");
        return;
    }

    folder.pages = folder.pages || [];

    if (!folder.pages.includes(String(pageNumber))) {
        folder.pages.push(String(pageNumber));
        saveCollections();
        alert("Added to Book Remark.");
    } else {
        alert("This page is already in this folder.");
    }
}







// ======================================
// SEARCH PAGE: NOTED / BOOK REMARK PICKER
// ======================================

    
    
function showSearchPageFolderPicker(section, pageNumber) {

    const darkMode =
        localStorage.getItem("ZBC_DARK_MODE") === "true";

    const folderFiles = collections.filter(file =>
        file.section === section
    );

    const oldPopup = document.getElementById(
        "searchPageFolderPopup"
    );

    if (oldPopup) oldPopup.remove();

    const page = String(pageNumber);
    const selected = new Set();

    folderFiles.forEach(file => {
        if (
            Array.isArray(file.pages) &&
            file.pages.some(saved => String(saved) === page)
        ) {
            selected.add(String(file.id));
        }
    });

    const previousBodyOverflow = document.body.style.overflow;

    const popup = document.createElement("div");

    function closeFolderPicker() {
        popup.remove();
        document.body.style.overflow = previousBodyOverflow;
        document.body.classList.remove("book-remark-popup-open");
    }

    popup.id = "searchPageFolderPopup";

    popup.style.cssText = `
        position:fixed;
        inset:0;
        z-index:999999;
        background:rgba(10,20,35,0.65);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:18px;
    `;

    const box = document.createElement("div");

    box.style.cssText = `
    width:100%;
    max-width:360px;
    max-height:80vh;
    overflow-y:auto;
    display:flex;
    flex-direction:column;
    background:${darkMode ? "#263648" : "white"};
    color:${darkMode ? "#ffffff" : "#172b46"};
    border-radius:16px;
    padding:20px;
    box-sizing:border-box;
    box-shadow:0 12px 40px rgba(0,0,0,0.25);
`;

    const heading = document.createElement("h3");
    heading.textContent = "Add to " + section;
    heading.style.cssText = `
        margin:0 0 6px;
        font-size:20px;
    `;

    const description = document.createElement("p");
    description.textContent =
        "Choose folders for No. " + pageNumber;
    description.style.cssText = `
        margin:0 0 15px;
        color:#64748b;
        font-size:14px;
    `;

    const folderList = document.createElement("div");

    folderList.style.cssText = `
    flex:1 1 auto;
    min-height:0;
    overflow-y:auto;
    display:flex;
    flex-direction:column;
    gap:9px;
    padding:2px;
    margin-bottom:12px;
`;
    function renderFolders() {

        folderList.innerHTML = "";

        if (folderFiles.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No folders yet. Create your first folder below.";
            empty.style.cssText = `
                text-align:center;
                color:#64748b;
                font-size:14px;
                padding:15px 5px;
            `;
            folderList.appendChild(empty);
        }

        folderFiles.forEach(file => {

            const id = String(file.id);
            const colour =
                /^#[0-9a-f]{6}$/i.test(file.color || "")
                    ? file.color
                    : "#2878c8";

            const isSelected = selected.has(id);

            const row = document.createElement("button");
            row.type = "button";

            row.style.cssText = `
                width:100%;
                display:flex;
                align-items:center;
                gap:11px;
                padding:13px;
                border:1px solid ${isSelected ? colour : "#e2e8f0"};
                border-left:5px solid ${colour};
                border-radius:10px;
                background: darkMode
    ? (isSelected ? "#34495e" : "#263648")
    : (isSelected ? "#f8fafc" : "white");
                color:${darkMode ? "#ffffff" : "#172b46"};
                text-align:left;
                cursor:pointer;
            `;

            const folderIcon = document.createElement("span");
            folderIcon.textContent = "📁";
            folderIcon.style.fontSize = "21px";

            const name = document.createElement("span");
            name.textContent = file.name;
            name.style.cssText = `
                flex:1;
                min-width:0;
                overflow-wrap:anywhere;
                font-weight:600;
                font-size:14px;
               color:#000000;
                
            `;

            const status = document.createElement("span");
            status.textContent = isSelected ? "✓" : "+";
            status.style.cssText = `
                width:27px;
                height:27px;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:50%;
                background:${isSelected ? colour : "#eef2f7"};
                color:${isSelected ? "white" : "#64748b"};
                font-weight:bold;
                font-size:17px;
            `;

            row.appendChild(folderIcon);
            row.appendChild(name);
            row.appendChild(status);

            row.addEventListener("click", function() {

                if (selected.has(id)) {
                    selected.delete(id);
                } else {
                    selected.add(id);
                }

                renderFolders();
            });

            folderList.appendChild(row);
        });
    }

    renderFolders();

    // CREATE NEW FOLDER BUTTON

    const createButton = document.createElement("button");
    createButton.type = "button";
    createButton.textContent = "＋ Create New Folder";

        createButton.style.cssText = `
    width:100%;
    padding:12px;
    background:${darkMode ? "#34495e" : "#eef5ff"};
color:${darkMode ? "#ffffff" : "#2878c8"};
    border:1px dashed #2878c8;
    border-radius:9px;
    font-weight:bold;
    font-size:14px;
    cursor:pointer;
    margin-bottom:12px;
    flex-shrink:0;
    position:relative;
    z-index:2;
    pointer-events:auto;
`;
    
        let createForm = null;

createButton.addEventListener("click", function() {

    if (createForm) {

        const isHidden = createForm.style.display === "none";

        createForm.style.display = isHidden
            ? "block"
            : "none";

        if (isHidden) {
            const oldNameInput = createForm.querySelector(
                'input[type="text"]'
            );

            if (oldNameInput) {
                oldNameInput.value = "";
            }
        }

        return;
    }

    createForm = document.createElement("div");

    createForm.style.cssText = `
        padding:12px;
        margin-bottom:12px;
        background:${darkMode ? "#263648" : "#f8fafc"};
border:1px solid ${darkMode ? "#526579" : "#dbe5f0"};
        border-radius:10px;
        display:flex;
        flex-direction:column;
        gap:10px;
    `;

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    
    
   nameInput.value = "";
    nameInput.placeholder = "Enter folder name";

    nameInput.style.cssText = `
        width:100%;
        padding:12px;
        border:1px solid ${darkMode ? "#526579" : "#cbd5e1"};
background:${darkMode ? "#17212e" : "#ffffff"};
color:${darkMode ? "#ffffff" : "#172b46"};
        border-radius:8px;
        box-sizing:border-box;
        font-size:14px;
    `;
    
    
   

    const colourInput = document.createElement("input");
colourInput.type = "color";
colourInput.value = "#90EE90";

colourInput.style.cssText = `
    position:absolute;
    inset:0;
    width:100%;
    height:100%;
    opacity:0;
    cursor:pointer;
`;

const colourPreview = document.createElement("div");

colourPreview.textContent = "Choose Colour";

colourPreview.style.cssText = `
    position:relative;
    width:100%;
    height:45px;
    background:${colourInput.value};
    border:1px solid #cbd5e1;
    border-radius:8px;
    display:flex;
    align-items:center;
    justify-content:center;
    font-size:14px;
    font-weight:600;
    color:#174d25;
    overflow:hidden;
`;

colourPreview.appendChild(colourInput);

colourInput.addEventListener("input", function() {
    colourPreview.style.background = colourInput.value;
});

    const error = document.createElement("p");
    error.style.cssText = `
        color:#df4545;
        font-size:13px;
        margin:0;
    `;

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.textContent = "Create Folder";

    confirmButton.style.cssText = `
        width:100%;
        padding:12px;
        background:#2878c8;
        color:white;
        border:none;
        border-radius:8px;
        font-weight:bold;
    `;

    confirmButton.addEventListener("click", function() {

        const folderName = nameInput.value.trim();

        if (!folderName) {
            error.textContent = "Please enter a folder name.";
            return;
        }

        const duplicate = folderFiles.some(file =>
            String(file.name).toLowerCase() ===
            folderName.toLowerCase()
        );

        if (duplicate) {
            error.textContent = "This folder name already exists.";
            return;
        }

        const newFile = {
            id: "folder_" + Date.now(),
            section: section,
            name: folderName,
            color: colourInput.value,
            pages: [page]
        };

       collections.unshift(newFile);
        folderFiles.unshift(newFile);

        selected.add(String(newFile.id));

        saveCollections();

        createForm.style.display = "none";

        renderFolders();
    });

    createForm.appendChild(nameInput);
createForm.appendChild(colourPreview);
    createForm.appendChild(error);
    createForm.appendChild(confirmButton);

    box.insertBefore(createForm, saveButton);

    nameInput.focus();
});
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save Changes";

    saveButton.style.cssText = `
        width:100%;
        padding:13px;
        background:${darkMode ? "#3b82c4" : "#2878c8"};
        color:white;
        border:none;
        border-radius:9px;
        font-weight:bold;
        font-size:15px;
        cursor:pointer;
        margin-bottom:8px;
    `;

    saveButton.addEventListener("click", function() {

        folderFiles.forEach(file => {

            if (!Array.isArray(file.pages)) {
                file.pages = [];
            }

            const id = String(file.id);

            if (selected.has(id)) {

                if (!file.pages.some(saved =>
                    String(saved) === page
                )) {
                    file.pages.push(page);
                }

            } else {

                file.pages = file.pages.filter(saved =>
                    String(saved) !== page
                );
            }
        });

        saveCollections();

        closeFolderPicker();

        alert(
            "No. " + pageNumber +
            " updated in " + section + "."
        );
    });

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";

    cancelButton.style.cssText = `
        width:100%;
        padding:12px;
        background:${darkMode ? "#405166" : "#eef2f7"};
color:${darkMode ? "#ffffff" : "#173b63"};
        border:none;
        border-radius:9px;
        font-weight:bold;
        cursor:pointer;
    `;

    cancelButton.addEventListener("click", function() {
        closeFolderPicker();
    });

    box.appendChild(heading);
    box.appendChild(description);
    box.appendChild(folderList);
    box.appendChild(createButton);
    box.appendChild(saveButton);
    box.appendChild(cancelButton);

   popup.appendChild(box);

document.body.style.overflow = "hidden";
document.body.classList.add("book-remark-popup-open");

const bookScreen = document.getElementById(
    "bookRemarkFullScreen"
);

if (bookScreen) {
    bookScreen.style.overflowY = "hidden";
}

document.body.appendChild(popup);



}



// NOTED
function addSearchPageToNoted(pageNumber) {
    showSearchPageFolderPicker("Noted", pageNumber);
}


// BOOK REMARK
function addSearchPageToBookRemark(pageNumber) {
    showSearchPageFolderPicker("Book Remark", pageNumber);
}








let currentResultsPage = 1;
let previousSearchQuery = "";


let resultsPageDirection = "next";







function searchPages() {

    const q = document.getElementById("search")
        .value.trim().toLowerCase();

    const searchText = q.replace(/[^a-z0-9]/g, "");

    // RESET TO PAGE 1 WHEN SEARCH CHANGES
    if (q !== previousSearchQuery) {
        currentResultsPage = 1;
        previousSearchQuery = q;
    }

    const pageSize = 20;

    function highlightWord(word) {

        const chars = [...word];
        const matched = new Set();

        const normalize = text =>
            text.toLowerCase().replace(/[^a-z0-9]/g, "");

        const target = normalize(searchText);

        if (!target) return escapeHTML(word);

        let source = "";
        let positions = [];

        chars.forEach((char, index) => {
            const clean = normalize(char);

            for (const letter of clean) {
                source += letter;
                positions.push(index);
            }
        });

        let pos = 0;

        while ((pos = source.indexOf(target, pos)) !== -1) {
            for (let i = pos; i < pos + target.length; i++) {
                matched.add(positions[i]);
            }
            pos++;
        }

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

        return chars.map((char, index) =>
            matched.has(index)
                ? `<mark>${escapeHTML(char)}</mark>`
                : escapeHTML(char)
        ).join("");
    }

    // SEARCH AND SORT RESULTS
    const matches = pages.map(page => {

        const number = String(page.number).toLowerCase();

        const words = page.words.join(" ")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

        const ocrText = (page.ocr || "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

        let score = 0;

        if (number.includes(q)) score += 100;

        if (words === searchText) score += 1000;
        else if (words.includes(searchText)) score += 500;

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

        return {
            page,
            score,
            exactNumber: number === q
        };

    })
    .filter(item => item.score > 0)
    .sort((a, b) =>
        Number(b.exactNumber) - Number(a.exactNumber) ||
        b.score - a.score
    )
    .map(item => item.page);


    // PAGINATION CALCULATION
    const totalPages = Math.ceil(matches.length / pageSize);

    if (currentResultsPage > totalPages) {
        currentResultsPage = Math.max(1, totalPages);
    }

    const startIndex =
        (currentResultsPage - 1) * pageSize;

    const displayedMatches =
        matches.slice(startIndex, startIndex + pageSize);

    document.getElementById("found").textContent =
        matches.length;

    const resultsBox = document.getElementById("results");
    
    
    
    // ANIMATE ONLY WHEN PAGE DIRECTION IS SET

resultsBox.classList.remove("slide-next", "slide-prev");

if (resultsPageDirection === "next" ||
    resultsPageDirection === "prev") {

    void resultsBox.offsetWidth;

    resultsBox.classList.add(
        resultsPageDirection === "next"
            ? "slide-next"
            : "slide-prev"
    );

    resultsPageDirection = "";
}
    


    // DISPLAY 20 RESULTS
    resultsBox.innerHTML =
        displayedMatches.map(page => {

            const savedColour =
                starredPages[String(page.number)];

            const starColour =
                savedColour && starColours[savedColour]
                    ? starColours[savedColour]
                    : "#d6a000";

            const starSymbol = savedColour ? "★" : "☆";

            const buttonStyle = `
                width:34px;
                height:34px;
                display:inline-flex;
                align-items:center;
                justify-content:center;
                border:none;
                border-radius:10px;
                font-size:19px;
                font-weight:bold;
                cursor:pointer;
                padding:0;
                margin-left:3px;
                vertical-align:middle;
                touch-action:manipulation;
                box-shadow:0 2px 5px rgba(0,0,0,0.10);
            `;

            return `
                <div class="result">

                    <h3 style="
                        display:flex;
                        align-items:center;
                        gap:4px;
                        flex-wrap:nowrap;
                        margin:0 0 12px;
                    ">

                        <span style="
                            font-size:18px;
                            font-weight:700;
                            white-space:nowrap;
                            margin-right:auto;
                        ">
                            ZBC. ${page.number}
                        </span>

                        <button
                            type="button"
                            class="star-page"
                            data-page="${page.number}"
                            title="Give Star"
                            style="
                                ${buttonStyle}
                                background:#fff3cd;
                                color:${starColour};
                            ">
                            ${starSymbol}
                        </button>

                        <button
                            type="button"
                            class="noted-page"
                            data-page="${page.number}"
                            title="Add to Noted"
                            style="
                                ${buttonStyle}
                                background:#dcfce7;
                                color:#16a34a;
                            ">
                            <span style="font-size:19px;">▤</span>
                        </button>

                        <button
                            type="button"
                            class="book-remark-page"
                            data-page="${page.number}"
                            title="Add to Book Remark"
                            style="
                                ${buttonStyle}
                                background:#f3e8ff;
                                color:#9333ea;
                            ">
                            <span style="font-size:19px;">▣</span>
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


    // CREATE PAGE NUMBER ROW
    if (totalPages > 1) {
        
        
        
       const darkMode = document.body.classList.contains("dark-mode");

        const pagination = document.createElement("div");
        
        
        pagination.className = "search-pagination";
        

        pagination.style.cssText = `
            display:flex;
            align-items:center;
            gap:6px;
            margin:20px 0;
            padding:10px 0;
            width:100%;
        `;

        const numberRow = document.createElement("div");

        numberRow.style.cssText = `
            display:flex;
            align-items:center;
            gap:6px;
            overflow-x:auto;
            white-space:nowrap;
            flex:1;
            min-width:0;
            padding:-5px 2px;
            scrollbar-width:thin;
            -webkit-overflow-scrolling:touch;
        `;

        // PREVIOUS BUTTON
        const previousButton = document.createElement("button");

        previousButton.textContent = "‹";

        previousButton.style.cssText = `
            flex-shrink:0;
            min-width:38px;
            height:38px;
            border:none;
            border-radius:9px;
            background:${darkMode ? "#263648" : "#e5e7eb"};
color:${darkMode ? "#ffffff" : "#333"};
            font-size:22px;
            cursor:pointer;
        `;

        previousButton.disabled = currentResultsPage === 1;

        previousButton.addEventListener("click", function() {

            if (currentResultsPage > 1) {
                currentResultsPage--;
                searchPages();
            }

        });

        pagination.appendChild(previousButton);


        // ALL PAGE NUMBERS
        for (let i = 1; i <= totalPages; i++) {

            const numberButton = document.createElement("button");

            numberButton.textContent = i;

            numberButton.style.cssText = `
                flex-shrink:0;
                min-width:38px;
                height:38px;
                border:none;
                border-radius:9px;
                font-size:15px;
                font-weight:bold;
                cursor:pointer;
                background:${i === currentResultsPage
    ? "#2563eb"
    : darkMode ? "#263648" : "#e5e7eb"};
color:${darkMode || i === currentResultsPage
    ? "#ffffff"
    : "#333333"};
            `;

            numberButton.addEventListener("click", function() {

                currentResultsPage = i;
                searchPages();

            });

            numberRow.appendChild(numberButton);

        }

        pagination.appendChild(numberRow);


        // NEXT BUTTON
        const nextButton = document.createElement("button");

        nextButton.textContent = "›";

        nextButton.style.cssText = `
            flex-shrink:0;
            min-width:38px;
            height:38px;
            border:none;
            border-radius:9px;
            background:${darkMode ? "#263648" : "#e5e7eb"};
color:${darkMode ? "#ffffff" : "#333"};
            font-size:22px;
            cursor:pointer;
        `;

        nextButton.disabled = currentResultsPage === totalPages;

        nextButton.addEventListener("click", function() {

            if (currentResultsPage < totalPages) {
                currentResultsPage++;
                searchPages();
            }

        });

        pagination.appendChild(nextButton);

        resultsBox.appendChild(pagination);

        // KEEP SELECTED NUMBER VISIBLE
        const selectedButton =
            numberRow.children[currentResultsPage - 1];

        if (selectedButton) {

    requestAnimationFrame(() => {

        const rowRect = numberRow.getBoundingClientRect();
        const buttonRect = selectedButton.getBoundingClientRect();

        const move =
            buttonRect.left -
            rowRect.left +
            numberRow.scrollLeft -
            (numberRow.clientWidth / 2) +
            (selectedButton.offsetWidth / 2);

        numberRow.scrollLeft = move;

    });

}
    }


    // VIEW IMAGE BUTTON
    resultsBox.querySelectorAll(".view-image").forEach(button => {

        button.addEventListener("click", function() {

            const imagePath = decodeURIComponent(
                this.getAttribute("data-image")
            );

            zoomImage(imagePath, q);

        });

    });


    // STAR BUTTON
    resultsBox.querySelectorAll(".star-page").forEach(button => {

        button.addEventListener("click", function(event) {

            event.preventDefault();
            event.stopPropagation();

            choosePageStar(
                this.getAttribute("data-page")
            );

        });

    });


    // NOTED BUTTON
    resultsBox.querySelectorAll(".noted-page").forEach(button => {

        button.addEventListener("click", function(event) {

            event.preventDefault();
            event.stopPropagation();

            addSearchPageToNoted(
                this.getAttribute("data-page")
            );

        });

    });


    // BOOK REMARK BUTTON
    resultsBox.querySelectorAll(".book-remark-page").forEach(button => {

        button.addEventListener("click", function(event) {

            event.preventDefault();
            event.stopPropagation();

            addSearchPageToBookRemark(
                this.getAttribute("data-page")
            );

        });

    });
    
    
    
    
    
   // SWIPE LEFT AND RIGHT TO CHANGE SEARCH PAGES

if (!document.body.dataset.searchSwipeReady) {

    document.body.dataset.searchSwipeReady = "true";

    let startX = 0;
    let startY = 0;
    let validSwipe = false;

    document.addEventListener("touchstart", function(event) {

        const resultsBox = document.getElementById("results");

        if (
            !resultsBox ||
            !resultsBox.getClientRects().length ||
            event.touches.length !== 1
        ) {
            validSwipe = false;
            return;
        }

        // KEEP BUTTONS AND INPUTS WORKING
        if (
            event.target.closest(
                "button, input, textarea, select, a, .image-viewer"
            )
        ) {
            validSwipe = false;
            return;
        }

        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;

        validSwipe = true;

    }, { passive: true });


    document.addEventListener("touchend", function(event) {

        if (!validSwipe || !event.changedTouches.length) {
            validSwipe = false;
            return;
        }

        validSwipe = false;

        const endX = event.changedTouches[0].clientX;
        const endY = event.changedTouches[0].clientY;

        const differenceX = endX - startX;
        const differenceY = endY - startY;

        // IGNORE NORMAL UP AND DOWN SCROLLING
        if (
            Math.abs(differenceX) < 70 ||
            Math.abs(differenceX) < Math.abs(differenceY) * 1.3
        ) {
            return;
        }

        const totalResults = Number(
            document.getElementById("found").textContent
        );

        const totalPages = Math.ceil(totalResults / 20);

        // SWIPE LEFT = NEXT PAGE
if (differenceX < 0 && currentResultsPage < totalPages) {

    resultsPageDirection = "next";
    currentResultsPage++;
    searchPages();

}

        // SWIPE RIGHT = PREVIOUS PAGE
else if (
    differenceX > 0 &&
    currentResultsPage > 1
) {

    resultsPageDirection = "prev";
    currentResultsPage--;
    searchPages();

}

        }, { passive: true });

}

    // REAPPLY DARK MODE AFTER PAGE CHANGE
if (typeof window.applyDarkMode === "function") {
    window.applyDarkMode(
        localStorage.getItem("ZBC_DARK_MODE") === "true"
    );
}

}







    
async function zoomImage(src, searchWord = "") {

    const viewer = document.createElement("div");

    viewer.className = "image-viewer";

    viewer.innerHTML = `
        <button class="close-image" type="button">✕</button>

        <div class="image-page-number"
             style="
                position:absolute;
                top:2px;
                left:2px;
                z-index:100001;
                background:rgba(0,0,0,0.75);
                color:white;
                padding:2px 6px;
                border-radius:10px;
                font-size:14px;
                font-weight:bold;
                white-space:nowrap;
             ">
        </div>

      <img class="zoom-picture dark-page-image" src="${src}" alt="Page image">

        <svg class="highlight-overlay"
             xmlns="http://www.w3.org/2000/svg">
        </svg>
    `;

    document.body.appendChild(viewer);

    const img = viewer.querySelector(".zoom-picture");
    const overlay = viewer.querySelector(".highlight-overlay");
    const closeBtn = viewer.querySelector(".close-image");
    const pageNumber = viewer.querySelector(".image-page-number");

    closeBtn.addEventListener("click", () => viewer.remove());

    let currentIndex = pages.findIndex(page =>
        String(page.image).split("/").pop() ===
        String(src).split("/").pop()
    );

    const totalPages = 550;

    function updatePageNumber() {

        const currentRecord = pages[currentIndex];

        pageNumber.textContent = currentRecord
            ? `No. ${currentRecord.number} / ${pages.length}`
            : "";
    }

    updatePageNumber();

    let scale = 1;
    let startScale = 1;
    let startDistance = 0;

    let posX = 0;
    let posY = 0;
    let startX = 0;
    let startY = 0;

    let touchStartX = 0;
    let touchStartY = 0;

    let pinchGesture = false;
    let singleTouchGesture = false;

    let pinchFocusX = 0;
    let pinchFocusY = 0;

    let pageDirection = "";
    let imageVersion = 0;

    function normalize(text) {
        return text.toLowerCase().replace(/[^a-z0-9]/g, "");
    }

    // LOAD NEXT OR PREVIOUS IMAGE

    function changePage(direction) {

        const newIndex = direction === "next"
            ? currentIndex + 1
            : currentIndex - 1;

        if (newIndex < 0 || newIndex >= pages.length) return;

        pageDirection = direction;

        currentIndex = newIndex;

        scale = 1;
        posX = 0;
        posY = 0;

        pinchGesture = false;
        singleTouchGesture = false;
        startDistance = 0;

        updatePageNumber();

        overlay.innerHTML = "";

        img.src = pages[currentIndex].image;
    }

    // OCR AND HIGHLIGHT SEARCH WORD

    img.onload = async function () {

        const thisVersion = ++imageVersion;

        if (pageDirection) {

            const animation =
                pageDirection === "next"
                    ? ["100% 0", "0 0"]
                    : ["-100% 0", "0 0"];

            [img, overlay].forEach(element => {
                element.animate(
                    [
                        { translate: animation[0], opacity: 0.4 },
                        { translate: animation[1], opacity: 1 }
                    ],
                    {
                        duration: 250,
                        easing: "ease-out"
                    }
                );
            });

            pageDirection = "";
        }

        updateImage();

        if (typeof Tesseract === "undefined") return;

        let worker;

        try {

            worker = await Tesseract.createWorker("eng");

            const result = await worker.recognize(img);

            if (thisVersion !== imageVersion) {
                await worker.terminate();
                return;
            }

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

            overlay.innerHTML = "";

            words.forEach(word => {

                const text = normalize(word.text);

                if (target && text.includes(target)) {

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
                }
            });

        } catch (error) {

            console.log("Image OCR error:", error);

        } finally {

            if (worker) {
                await worker.terminate();
            }
        }
    };

    if (img.complete && img.naturalWidth > 0) {
        img.onload();
    }

    function distance(touches) {

        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;

        return Math.sqrt(dx * dx + dy * dy);
    }

    // UPDATE IMAGE POSITION AND SIZE

    
function updateImage() {

    const viewerWidth = viewer.clientWidth;
    const viewerHeight = viewer.clientHeight;

    const imageRatio = img.naturalWidth / img.naturalHeight;
    const viewerRatio = viewerWidth / viewerHeight;

    let baseWidth;
    let baseHeight;

    if (imageRatio > viewerRatio) {
        baseWidth = viewerWidth;
        baseHeight = viewerWidth / imageRatio;
    } else {
        baseHeight = viewerHeight;
        baseWidth = viewerHeight * imageRatio;
    }

    const maxX = Math.max(0, (baseWidth * scale - viewerWidth) / 2);
    const maxY = Math.max(0, (baseHeight * scale - viewerHeight) / 2);

    // Keep the selected position unless it crosses the image boundary.
    if (Math.abs(posX) > maxX) {
        posX = Math.sign(posX) * maxX;
    }

    if (Math.abs(posY) > maxY) {
        posY = Math.sign(posY) * maxY;
    }

    const transform =
        `translate(calc(-50% + ${posX}px), calc(-50% + ${posY}px)) scale(${scale})`;

    img.style.transform = transform;
    overlay.style.transform = transform;
}


    // TOUCH START

    viewer.addEventListener("touchstart", function(e) {

        if (e.target !== img) return;

        if (e.touches.length === 2) {

            e.preventDefault();

            pinchGesture = true;
            singleTouchGesture = false;

            startDistance = distance(e.touches);
            startScale = scale;

            const rect = viewer.getBoundingClientRect();

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const midX = (
                e.touches[0].clientX + e.touches[1].clientX
            ) / 2;

            const midY = (
                e.touches[0].clientY + e.touches[1].clientY
            ) / 2;

            pinchFocusX = (midX - centerX - posX) / scale;
            pinchFocusY = (midY - centerY - posY) / scale;
        }

        if (e.touches.length === 1 && !pinchGesture) {

            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;

            startX = touchStartX - posX;
            startY = touchStartY - posY;

            singleTouchGesture = scale <= 1;
        }

    }, { passive: false });

    // TOUCH MOVE

    viewer.addEventListener("touchmove", function(e) {

        if (e.target !== img) return;

        e.preventDefault();

        if (e.touches.length === 2 && startDistance > 0) {

            scale = Math.min(
                6,
                Math.max(1, startScale * distance(e.touches) / startDistance)
            );

            const rect = viewer.getBoundingClientRect();

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const midX = (
                e.touches[0].clientX + e.touches[1].clientX
            ) / 2;

            const midY = (
                e.touches[0].clientY + e.touches[1].clientY
            ) / 2;

            posX = midX - centerX - scale * pinchFocusX;
            posY = midY - centerY - scale * pinchFocusY;

            updateImage();
        }

        if (e.touches.length === 1 && scale > 1 && !pinchGesture) {

            posX = e.touches[0].clientX - startX;
            posY = e.touches[0].clientY - startY;

            updateImage();
        }

    }, { passive: false });

    // TOUCH END: SWIPE BETWEEN PICTURES

    viewer.addEventListener("touchend", function(e) {

        if (pinchGesture) {

            if (e.touches.length < 2) {
                pinchGesture = false;
                startDistance = 0;
            }

            singleTouchGesture = false;
            return;
        }

        if (
            singleTouchGesture &&
            scale <= 1 &&
            e.changedTouches.length
        ) {

            const touch = e.changedTouches[0];

            const differenceX = touch.clientX - touchStartX;
            const differenceY = touch.clientY - touchStartY;

            if (
                Math.abs(differenceX) > 60 &&
                Math.abs(differenceX) > Math.abs(differenceY) * 1.2
            ) {

                if (differenceX < 0) {
                    changePage("next");
                } else {
                    changePage("prev");
                }
            }
        }

        singleTouchGesture = false;
        startDistance = 0;

    });

    // CLOSE WHEN TAPPING OUTSIDE IMAGE

    viewer.addEventListener("click", function(e) {

        if (e.target === viewer) viewer.remove();

    });

    // DOUBLE TAP: ZOOM 2X AND RESTORE PREVIOUS ZOOM

    let lastTapTime = 0;
    let doubleTapZoomed = false;

    let previousScale = 1;
    let previousPosX = 0;
    let previousPosY = 0;

    img.addEventListener("touchend", function(e) {

        if (pinchGesture || e.touches.length !== 0) return;

        if (e.changedTouches.length !== 1) return;

        const now = Date.now();

        if (now - lastTapTime < 300) {

            e.preventDefault();

            if (!doubleTapZoomed) {

                // SAVE PREVIOUS ZOOM

                previousScale = scale;
                previousPosX = posX;
                previousPosY = posY;

                // ZOOM AT TAPPED POSITION

                const touch = e.changedTouches[0];

                const rect = viewer.getBoundingClientRect();

                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;

                const localX = (
                    touch.clientX - centerX - posX
                ) / scale;

                const localY = (
                    touch.clientY - centerY - posY
                ) / scale;

                scale = 2;

                posX = touch.clientX - centerX - localX * scale;
                posY = touch.clientY - centerY - localY * scale;

                doubleTapZoomed = true;

            } else {

                // RESTORE PREVIOUS ZOOM

                scale = previousScale;
                posX = previousPosX;
                posY = previousPosY;

                doubleTapZoomed = false;
            }

            updateImage();

            lastTapTime = 0;

        } else {

            lastTapTime = now;
        }

    }, { passive: false });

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
let appBackStack = [];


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

const universalBack = document.getElementById("universalBack");

if (openNav) {
    openNav.addEventListener("click", function () {
        sideNav.classList.add("active");
        navOverlay.classList.add("active");

        universalBack.hidden = false;
    });
}

    function closeSidebar() {
    sideNav.classList.remove("active");
    navOverlay.classList.remove("active");

    universalBack.hidden = true;
}

if (closeNav) {
    closeNav.addEventListener("click", closeSidebar);
}

const globalBack = document.getElementById("globalBack");

if (globalBack) {
    globalBack.addEventListener("click", () => {
        if (typeof window.handleAppBack === "function") {
            window.handleAppBack();
        }
    });
}

if (navOverlay) {
    navOverlay.addEventListener("click", closeSidebar);
}


/* SHOW ONLY THE SELECTED SECTION */

function showSection(section) {

    currentSection = section;

    sidebarMenu.hidden = true;
    sectionContent.hidden = false;
    
   updateGlobalBackVisibility();
    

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



function updateGlobalBackVisibility() {

    const globalBack = document.getElementById("globalBack");

    if (!globalBack) return;

    globalBack.hidden = !sidebarMenu.hidden;
}


    /* BACK TO MENU */

function returnToMenu() {

    Object.values(sectionPanels).forEach(id => {
        const panel = document.getElementById(id);

        if (panel) panel.hidden = true;
    });

    sectionContent.hidden = true;
    sidebarMenu.hidden = false;

updateGlobalBackVisibility();
}

    /* UNIVERSAL BACK NAVIGATION */

    
window.handleAppBack = function () {

    // 1. Close image viewer
    const viewer = document.querySelector(".image-viewer");

    if (viewer) {
        viewer.remove();
        return "handled";
    }

    // 2. Return from Star colour pages to Star groups
    const highlightedList = document.getElementById(
        "highlightedCollectionsList"
    );

    if (
        !sectionContent.hidden &&
        sectionTitle.textContent === "Highlighted" &&
        highlightedList &&
        highlightedList.querySelector("h3")
    ) {
        renderHighlightedGroups();
        return "handled";
    }

    // 3. Close open folder
    const folder = document.getElementById("bookRemarkFullScreen");

    if (folder) {
        const section = folder.dataset.section;
        const listId = folder.dataset.listId;

        folder.remove();
        renderSectionFiles(section, listId);

        return "handled";
    }

    // 4. Return to sidebar menu
    if (!sectionContent.hidden) {
        returnToMenu();
        return "handled";
    }

    // 5. Close sidebar
    if (sideNav.classList.contains("active")) {
        closeSidebar();
        return "handled";
    }

    // 6. Already on main screen
    return "main";
};



/* UNIVERSAL BACK ARROW */

universalBack.addEventListener("click", function () {
    window.handleAppBack();
});



if (backToMenu) {
    backToMenu.addEventListener("click", returnToMenu);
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

    const isBookRemark = section === "Book Remark";

    const colourInput = isBookRemark
        ? `<div class="colour-picker-row">
                <label for="newFileColor" class="colour-picker-button">
                    🎨 Colour
                </label>
                <div class="colour-picker-control"
                     id="colourPickerDisplay">
                    <input type="color"
                           id="newFileColor"
                           value="#51ff8e">
                </div>
            </div>
            <div class="colour-picker-divider"></div>`
        : `<select id="newFileColor">
                <option value="#2878c8">Blue</option>
                <option value="#299b68">Green</option>
                <option value="#df4545">Red</option>
                <option value="#d69b32">Yellow</option>
                <option value="#8756c5">Purple</option>
                <option value="#e67e22">Orange</option>
                <option value="#df65a6">Pink</option>
            </select>`;

    const darkMode = document.body.classList.contains("dark-mode");

    // REMOVE OLD POPUP IF IT EXISTS
    document.getElementById("createFileModalOverlay")?.remove();

    // CREATE POPUP ON THE WHOLE PHONE SCREEN
    document.body.insertAdjacentHTML("beforeend", `
        <div id="createFileModalOverlay"
             style="
                position:fixed;
                inset:0;
                width:100%;
                height:100%;
                background:rgba(0,0,0,0.65);
                display:flex;
                justify-content:center;
                align-items:center;
                padding:20px;
                box-sizing:border-box;
                z-index:100000;
                overflow-y:auto;
             ">

            <div class="file-form"
                 style="
                    width:100%;
                    max-width:420px;
                    max-height:90vh;
                    overflow-y:auto;
                    box-sizing:border-box;
                    background:${darkMode ? "#263648" : "#f0f3f8"} !important;
                    color:${darkMode ? "#ffffff" : "#172b46"} !important;
                    border:2px solid ${darkMode ? "#7189a3" : "#dce3ec"};
                    border-radius:16px;
                    padding:20px;
                    color-scheme:${darkMode ? "dark" : "light"};
                 ">

                <h3 style="color:${darkMode ? "#ffffff" : "#172b46"};">
                    Create New File
                </h3>

                <input
                    type="text"
                    id="newFileName"
                    placeholder="Enter file name"
                >

                ${colourInput}

                ${isBookRemark ? `
                    <div id="folderPreview"
                         class="collection-item"
                         style="border-left:5px solid #2878c8;
                                background:#2878c818;">

                        <div class="collection-item-title">
                            <span id="previewFolderName">New Folder</span>
                        </div>

                        <div class="collection-item-pages">
                            Pages: No pages yet
                        </div>

                    </div>
                ` : ""}

               <div style="
    display:flex !important;
    flex-direction:row !important;
    gap:12px !important;
    width:100% !important;
    margin-top:20px;
">

    <button type="button" id="saveNewFile"
        style="
            flex:1 !important;
            width:50% !important;
            height:48px !important;
            background:#2878c8 !important;
            color:white !important;
            border:none !important;
            border-radius:12px !important;
            font-size:15px !important;
            font-weight:bold !important;
        ">
        ✓ Save File
    </button>

    <button type="button" id="cancelNewFile"
        style="
            flex:1 !important;
            width:50% !important;
            height:48px !important;
            background:#52677d !important;
            color:white !important;
            border:none !important;
            border-radius:12px !important;
            font-size:15px !important;
            font-weight:bold !important;
        ">
        ✕ Cancel
    </button>

</div>

            </div>
        </div>
    `);

    const overlay = document.getElementById("createFileModalOverlay");
    const nameInput = document.getElementById("newFileName");
    const colorInput = document.getElementById("newFileColor");

    if (isBookRemark) {

        const preview = document.getElementById("folderPreview");
        const previewName = document.getElementById("previewFolderName");
        const colourDisplay = document.getElementById("colourPickerDisplay");

        function updatePreview() {

            const color = colorInput.value;

            colourDisplay.style.backgroundColor = color;
            preview.style.border = "2px solid " + color;
preview.style.borderLeftWidth = "7px";
preview.style.backgroundColor = color + "18";
preview.style.borderRadius = "10px";
            previewName.style.color = color;

            previewName.textContent =
                nameInput.value.trim() || "New Folder";
        }

        colorInput.addEventListener("input", updatePreview);
        nameInput.addEventListener("input", updatePreview);

        updatePreview();
    }

    document.getElementById("saveNewFile")
        .addEventListener("click", function () {

            const name = nameInput.value.trim();
            const color = colorInput.value;

            if (!name) {

                alert(
                    "Cannot save this folder!\n\n" +
                    "You forgot to enter a file name.\n" +
                    "Please write a file name first, then press Save File again."
                );

                nameInput.focus();
                nameInput.style.border = "2px solid red";

                return;
            }

            collections.unshift({
                id: Date.now().toString() +
                    Math.random().toString(16).slice(2),

                section: section,
                name: name,
                color: color,
                pages: []
            });

            saveCollections();

            overlay.remove();
            renderSectionFiles(section, listId);
        });

    document.getElementById("cancelNewFile")
        .addEventListener("click", function () {

            overlay.remove();
            renderSectionFiles(section, listId);
        });

    nameInput.focus();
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

    if (section === "Book Remark") {
        file.pages.sort((a, b) =>
            String(b).localeCompare(String(a), undefined, {
                numeric: true
            })
        );
    }

        if (!Array.isArray(file.pages)) {
            file.pages = [];
        }

        const item = document.createElement("div");

        item.dataset.fileId = file.id;

        item.className = section === "Book Remark"
            ? "collection-item book-remark-card"
            : "collection-item";

        item.style.border =
    "2px solid " + (file.color || "#2878c8");

item.style.borderLeftWidth = "6px";

item.style.borderRadius = "12px";

        if (section === "Book Remark") {

            item.style.backgroundColor =
                (file.color || "#2878c8") + "20";

            item.innerHTML = `
                <div class="book-remark-card-main">

                    <div class="book-remark-folder-icon">
                        📁
                    </div>

                    <div class="book-remark-card-info">

                        <div class="collection-item-title">
                            ${escapeHTML(file.name)}
                        </div>

                        <div class="collection-item-pages">
                            ${file.pages.length} pages
                        </div>

                    </div>

                    <button type="button"
                            class="book-remark-open"
                            data-action="view">
                        ❯
                    </button>

                </div>

                <div class="collection-actions">

                    <div class="book-remark-management-row">

                        <button type="button" data-action="rename">
                            Rename
                        </button>

                        <button type="button" data-action="color">
                            Change Colour
                        </button>

                    </div>

                    <details class="book-remark-more">

    <summary>
        ⋯ More options
    </summary>

    <button type="button" data-action="delete">
        Delete Folder
    </button>

</details>

                </div>
            `;

        } else {

            // OTHER SECTIONS KEEP THEIR EXISTING DESIGN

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
        }

        // CONNECT BUTTONS

        const actionButtons = item.querySelectorAll(
            "button[data-action]"
        );

        actionButtons.forEach(button => {

            button.onclick = function(event) {

                event.preventDefault();
                event.stopPropagation();

                handleFileAction(
                    file.id,
                    button.dataset.action,
                    section,
                    listId
                );
            };

        });

        // BOOK REMARK FOLDER OPENING

        if (section === "Book Remark") {

            const main = item.querySelector(
                ".book-remark-card-main"
            );

            main.addEventListener("click", function(event) {

                if (event.target.closest("button")) {
                    return;
                }

                handleFileAction(
                    file.id,
                    "view",
                    section,
                    listId
                );

            });
        }
        
        
        
        
       // APPLY DARK MODE TO MORE OPTIONS
if (
    section === "Book Remark" &&
    document.body.classList.contains("dark-mode")
) {
    item.querySelectorAll(
        ".book-remark-more, .book-remark-more summary, .book-remark-more button"
    ).forEach(element => {
        element.style.setProperty(
            "color",
            "#ffffff",
            "important"
        );
    });
}
        
        

        list.appendChild(item);

    });
}

















function handleFileAction(id, action, section, listId, pageNumber) {

    const file = collections.find(item => item.id === id);
    if (!file) return;

    if (!Array.isArray(file.pages)) {
        file.pages = [];
    }

    // =================================
    // GENERAL POPUP
    // =================================

    function showFolderDialog(title, message, inputType, initialValue, onConfirm) {

        const oldPopup = document.getElementById("folderActionPopup");
        if (oldPopup) oldPopup.remove();

        const popup = document.createElement("div");
        popup.id = "folderActionPopup";

        popup.style.cssText = `
            position:fixed;
            inset:0;
            background:rgba(0,0,0,0.55);
            z-index:1000005;
            display:flex;
            align-items:center;
            justify-content:center;
            padding:20px;
        `;

        const card = document.createElement("div");

        card.style.cssText = `
            background:white;
            color:#172b46;
            width:100%;
            max-width:340px;
            padding:20px;
            border-radius:14px;
            box-sizing:border-box;
        `;

        const heading = document.createElement("h3");
        heading.textContent = title;

        const description = document.createElement("p");
        description.textContent = message;

        card.appendChild(heading);
        card.appendChild(description);

        let input = null;

        if (inputType) {
            input = document.createElement("input");
            input.type = inputType;
            input.value = initialValue || "";

            input.style.cssText = `
                width:100%;
                padding:12px;
                margin:10px 0 18px;
                box-sizing:border-box;
                border:1px solid #ccc;
                border-radius:8px;
            `;

            card.appendChild(input);
        }

        const confirmButton = document.createElement("button");
        confirmButton.type = "button";
        confirmButton.textContent = "Confirm";

        confirmButton.style.cssText = `
            width:100%;
            padding:12px;
            margin-bottom:8px;
            background:#2878c8;
            color:white;
            border:none;
            border-radius:8px;
        `;

        confirmButton.addEventListener("click", function() {
            const value = input ? input.value : true;
            onConfirm(value);
            popup.remove();
        });

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel";

        cancelButton.style.cssText = `
            width:100%;
            padding:12px;
            background:#e8eef5;
            color:#173b63;
            border:none;
            border-radius:8px;
        `;

        cancelButton.addEventListener("click", function() {
            popup.remove();
        });

        card.appendChild(confirmButton);
        card.appendChild(cancelButton);

        popup.appendChild(card);
        document.body.appendChild(popup);
    }


    // =================================
    






function showSelectDialog(title, message, options, onConfirm) {

    const oldPopup = document.getElementById("folderSelectPopup");
    if (oldPopup) oldPopup.remove();

    const popup = document.createElement("div");
    popup.id = "folderSelectPopup";

    popup.style.cssText = `
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.6);
        z-index:1000005;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
    `;

    const card = document.createElement("div");

    card.style.cssText = `
    background:white;
    color:#172b46;
    width:100%;
    max-width:360px;
    max-height:80vh;
    display:flex;
    flex-direction:column;
    padding:20px;
    border-radius:16px;
    box-sizing:border-box;
    overflow:hidden;
`;

    const heading = document.createElement("h3");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;
    description.style.cssText = `
        font-size:13px;
        color:#64748b;
        margin:0 0 14px;
    `;

    const singleSelect = title === "Give Star";

    const list = document.createElement("div");

    list.style.cssText = `
    display:flex;
    flex-direction:column;
    gap:9px;
    overflow-y:auto;
    -webkit-overflow-scrolling:touch;
    min-height:0;
    flex:1;
    padding:2px 4px 8px 2px;
`;

    let selected = new Set(
    options
        .filter(option =>
            option.alreadyAdded ||
            (singleSelect && option.isCurrent)
        )
        .map(option => String(option.value))
);

    const buttons = [];

    const selectedDisplay = document.createElement("div");

    selectedDisplay.style.cssText = `
        padding:9px;
        margin-top:8px;
        border-radius:8px;
        background:#f1f5f9;
        font-size:13px;
        font-weight:bold;
        color:#334155;
    `;

    function updateSelection() {

        buttons.forEach(item => {

            const isSelected = selected.has(
                String(item.option.value)
            );

            item.button.style.background =
                item.option.color + "22";

            item.button.style.border = isSelected
                ? "2px solid " + item.option.color
                : "1px solid " + item.option.color;

            item.button.style.borderLeft =
                "5px solid " + item.option.color;

            item.status.textContent = item.option.alreadyAdded
                ? "✓ Already added"
                : isSelected
                    ? "✓ Selected"
                    : "Tap to select";

            item.status.style.color = item.option.color;

            item.check.textContent = isSelected ? "✓" : "";

            item.check.style.color = item.option.color;
        });

        if (singleSelect) {

            const chosen = options.find(option =>
                selected.has(String(option.value))
            );

            selectedDisplay.textContent = chosen
                ? "Selected colour: " + chosen.label
                : "Selected colour: None";

            selectedDisplay.style.color = chosen
                ? chosen.color
                : "#64748b";
        }
    }

    options.forEach(option => {

        const folderColour =
            /^#[0-9a-f]{6}$/i.test(option.color)
                ? option.color
                : "#2878c8";

        const button = document.createElement("button");
        button.type = "button";

        button.style.cssText = `
            width:100%;
            min-height:68px;
            padding:10px 12px;
            display:flex;
            align-items:center;
            gap:12px;
            background:${folderColour}22;
            border:1px solid ${folderColour};
            border-left:5px solid ${folderColour};
            border-radius:11px;
            text-align:left;
            cursor:pointer;
        `;

        const icon = document.createElement("span");
        icon.textContent = option.icon || "📁";
        icon.style.fontSize = "27px";

        const colourBox = document.createElement("span");

        colourBox.style.cssText = `
            display:block;
            width:13px;
            height:35px;
            flex-shrink:0;
            background:${folderColour};
            border-radius:5px;
        `;

        const details = document.createElement("div");

        details.style.cssText = `
            flex:1;
            min-width:0;
        `;

        const label = document.createElement("div");
        label.textContent = option.label;

        label.style.cssText = `
            font-size:14px;
            font-weight:bold;
            color:#172b46;
            overflow-wrap:anywhere;
        `;

        const status = document.createElement("div");

        status.style.cssText = `
            font-size:11px;
            margin-top:4px;
        `;

        details.appendChild(label);
        details.appendChild(status);

        const check = document.createElement("span");

        check.style.cssText = `
            font-size:21px;
            font-weight:bold;
            min-width:20px;
        `;

        button.appendChild(icon);
        button.appendChild(colourBox);
        button.appendChild(details);
        button.appendChild(check);

        button.addEventListener("click", function() {

            const value = String(option.value);

            if (option.alreadyAdded && !singleSelect) return;

            if (singleSelect) {

                selected.clear();
                selected.add(value);

            } else {

                if (selected.has(value)) {
                    selected.delete(value);
                } else {
                    selected.add(value);
                }
            }

            updateSelection();
        });

        buttons.push({
            button,
            status,
            check,
            option
        });

        list.appendChild(button);
    });

    updateSelection();

    const footer = document.createElement("div");

    footer.style.cssText = `
        flex-shrink:0;
        padding-top:12px;
        background:white;
    `;

    if (singleSelect) {

    const chosen = options.find(option =>
        selected.has(String(option.value))
    );

    selectedDisplay.textContent = chosen
        ? "Selected colour: " + chosen.label
        : "Selected colour: None";

    selectedDisplay.style.color = chosen
        ? chosen.color
        : "#64748b";
}

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.textContent = "Confirm";

    confirmButton.style.cssText = `
        width:100%;
        padding:13px;
        margin-top:8px;
        background:#238b57;
        color:white;
        border:none;
        border-radius:9px;
        font-weight:bold;
        font-size:14px;
    `;

    confirmButton.addEventListener("click", function() {

        if (selected.size === 0) {
            alert(singleSelect
                ? "Please choose a colour."
                : "Please select at least one folder."
            );
            return;
        }

        popup.remove();

        onConfirm(
            options.filter(option =>
                selected.has(String(option.value))
            )
        );
    });

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";

    cancelButton.style.cssText = `
        width:100%;
        padding:11px;
        margin-top:8px;
        background:#e8eef5;
        color:#173b63;
        border:none;
        border-radius:9px;
        font-weight:bold;
    `;

    cancelButton.addEventListener("click", function() {
        popup.remove();
    });

    footer.appendChild(confirmButton);
    footer.appendChild(cancelButton);

    card.appendChild(heading);
    card.appendChild(description);
    card.appendChild(list);
    card.appendChild(footer);

    popup.appendChild(card);
    document.body.appendChild(popup);
}












    // =================================
    // BUTTON STYLE
    // =================================

    function styleFolderButton(button, background, color, borderColor) {

        button.type = "button";

        button.style.cssText = `
            flex:1;
            min-width:0;
            padding:11px 7px;
            background:${background};
            color:${color};
            border:1px solid ${borderColor || background};
            border-radius:9px;
            font-size:12px;
            font-weight:bold;
            cursor:pointer;
        `;
    }


    // =================================
    // REFRESH CURRENT FOLDER
    // =================================

    function refreshFolder() {

        const screen = document.getElementById("bookRemarkFullScreen");

        if (screen) screen.remove();

        handleFileAction(file.id, "view", section, listId);
    }


    // =================================
    // VIEW BOOK REMARK FOLDER
    // =================================

    if (action === "view") {
        
        
        
        
       // =================================
// NOTED NOTEBOOK
// =================================

if (section === "Noted") {

    if (!Array.isArray(file.notes)) {
        file.notes = [];
    }

    const oldNotebook = document.getElementById("notebookFullScreen");
    if (oldNotebook) oldNotebook.remove();

    const notebook = document.createElement("div");
    notebook.id = "notebookFullScreen";

    notebook.style.cssText = `
        position:fixed;
        inset:0;
        width:100%;
        height:100dvh;
        background:#f1f5f9;
        color:#172b46;
        z-index:999990;
        overflow-y:auto;
        box-sizing:border-box;
    `;
    
    
    
    
   // NOTEBOOK HEADER

const header = document.createElement("div");

header.style.cssText = `
    display:flex;
    align-items:center;
    gap:12px;
    padding:15px;
    background:#24558b;
    color:white;
    position:sticky;
    top:0;
    z-index:10;
`;

const backButton = document.createElement("button");
backButton.textContent = "←";
backButton.style.cssText = `
    background:transparent;
    color:white;
    border:none;
    font-size:25px;
`;

backButton.addEventListener("click", function() {
    notebook.remove();
    renderSectionFiles(section, listId);
});

const title = document.createElement("strong");
title.textContent = file.name;
title.style.cssText = `
    flex:1;
    font-size:17px;
`;

header.appendChild(backButton);
header.appendChild(title);

notebook.appendChild(header);

// NEW NOTE BUTTON

const newNoteButton = document.createElement("button");

newNoteButton.textContent = "＋ New Note";

newNoteButton.style.cssText = `
    width:calc(100% - 28px);
    margin:14px;
    padding:13px;
    background:#238b57;
    color:white;
    border:none;
    border-radius:10px;
    font-size:15px;
    font-weight:bold;
`;

notebook.appendChild(newNoteButton);
    
    
   // SAVED NOTES LIST

const notesList = document.createElement("div");

notesList.id = "notesList";

notesList.style.cssText = `
    padding:14px;
`;

notebook.appendChild(notesList);

function renderNotes() {

    notesList.innerHTML = "";

    if (file.notes.length === 0) {
        notesList.textContent = "No notes yet. Create your first note.";
        return;
    }

    file.notes.forEach(note => {

        const card = document.createElement("div");

        card.style.cssText = `
            padding:15px;
            margin-bottom:12px;
            background:white;
            border:1px solid #dce3ed;
            border-radius:10px;
        `;

        const noteHeading = document.createElement("strong");
        noteHeading.textContent = note.title;
        
        
       noteHeading.style.cssText = `
    display:block;
    width:100%;
    font-size:16px;
    color:#24558b;
    cursor:pointer;
`;

noteHeading.addEventListener("click", function() {

    const oldNoteView = document.getElementById("fullNoteView");
    if (oldNoteView) oldNoteView.remove();

    
const noteView = document.createElement("div");
noteView.id = "fullNoteView";

noteView.style.cssText = `
    position:fixed;
    inset:0;
    width:100%;
    height:100dvh;
    background:#f1f5f9;
    color:#172b46;
    z-index:1000000;
    overflow-y:auto;
    padding-bottom:65px;
`;

const noteHeader = document.createElement("div");

noteHeader.style.cssText = `
    display:flex;
    align-items:center;
    padding:15px;
    background:#24558b;
    color:white;
    gap:12px;
    position:sticky;
top:0;;
    z-index:1000003;
`;

const closeButton = document.createElement("button");
closeButton.textContent = "←";

closeButton.style.cssText = `
    background:transparent;
    color:white;
    border:none;
    font-size:25px;
`;

closeButton.onclick = function() {
    noteView.remove();
};

const heading = document.createElement("strong");
heading.textContent = note.title;
heading.style.flex = "1";

noteHeader.appendChild(closeButton);
noteHeader.appendChild(heading);

// THREE-DOT MENU

const menuButton = document.createElement("button");
menuButton.textContent = "⋮";

menuButton.style.cssText = `
    background:transparent;
    color:white;
    border:none;
    font-size:27px;
    padding:0 8px;
`;

noteHeader.appendChild(menuButton);

// MENU POPUP

const menuPopup = document.createElement("div");

menuPopup.style.cssText = `
    display:none;
    position:absolute;
    top:55px;
    right:12px;
    width:150px;
    background:white;
    color:#172b46;
    border-radius:10px;
    box-shadow:0 3px 12px rgba(0,0,0,0.2);
    z-index:1000005;
    overflow:hidden;
`;

menuButton.onclick = function() {
    menuPopup.style.display =
        menuPopup.style.display === "none" ? "block" : "none";
};

noteHeader.appendChild(menuPopup);

// MENU OPTIONS

function createNoteMenuOption(label, callback) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    button.style.cssText = `
        display:block;
        width:100%;
        padding:13px;
        background:white;
        color:#172b46;
        border:none;
        border-bottom:1px solid #e2e8f0;
        text-align:left;
        font-size:14px;
    `;

    button.onclick = function() {
        menuPopup.style.display = "none";
        callback();
    };

    menuPopup.appendChild(button);
}

// NOTE CONTENT

const noteBody = document.createElement("div");

noteBody.style.cssText = `
    padding:20px 15px 100px;
    box-sizing:border-box;

    font-size:16px;
    line-height:40px;

    color:#172b46;
    background-color:#fffdf5;

    background-image: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 30px,
    #a9c9e8 31px,
    transparent 32px,
    transparent 40px
    
   background-position: 0 8px;
);

    white-space:pre-wrap;
    overflow-wrap:anywhere;
    min-height:70vh;

    user-select:text;
    -webkit-user-select:text;
    -webkit-touch-callout:default;
`;



if (note.contentHtml) {
    noteBody.innerHTML = note.contentHtml;
} else {
    noteBody.textContent = note.content || "";
}

// VIEW MODE - LOCK NOTE TEXT

heading.contentEditable = "false";
noteBody.contentEditable = "false";


// REMEMBER SELECTED WORD

let savedNoteRange = null;

document.addEventListener("selectionchange", function() {

    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    if (
        !selection.isCollapsed &&
        noteBody.contains(range.commonAncestorContainer)
    ) {
        savedNoteRange = range.cloneRange();
    }
});

function restoreNoteSelection() {

    if (!savedNoteRange) return false;

    const selection = window.getSelection();

    selection.removeAllRanges();
    selection.addRange(savedNoteRange);

    return true;
}

// SAVE OPTION

createNoteMenuOption("💾 Save", function() {

    note.title = heading.textContent.trim();
    note.content = noteBody.innerText.trim();
    note.contentHtml = noteBody.innerHTML;
    
    
    note.textAlign = currentHorizontalAlign;
note.verticalAlign = currentVerticalAlign;
    

    saveCollections();

    heading.contentEditable = "false";
    noteBody.contentEditable = "false";
    
    
   isNoteEditing = false;
    

    heading.style.outline = "none";
    noteBody.style.outline = "none";

    renderNotes();

    alert("Note saved successfully!");
});


let isNoteEditing = false;
        // EDIT OPTION

createNoteMenuOption("✏️ Edit", function() {

    isNoteEditing = true;

    heading.contentEditable = "true";
    noteBody.contentEditable = "true";

    heading.style.outline = "none";
    noteBody.style.outline = "none";

    noteBody.focus();
});
    
// =================================
// BOTTOM FORMATTING TOOLBAR
// =================================

const toolbar = document.createElement("div");

toolbar.style.cssText = `
    position:fixed;
    bottom:0;
    left:0;
    width:100%;
    display:flex;
    align-items:center;
    justify-content:space-around;
    gap:3px;
    padding:8px 5px;
    background:#e9edf3;
    border-top:1px solid #cbd5e1;
    z-index:1000004;
    
   pointer-events:auto;
    
    box-sizing:border-box;
`;

    function makeToolButton(label, action) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    button.style.cssText = `
        flex:1;
        min-width:0;
        height:38px;
        position:relative;
        background:white;
        color:#172b46;
        border:1px solid #d5dce5;
        border-radius:7px;
        font-size:17px;
        font-weight:bold;
        padding:0;
    `;

    if (label === "🔗") {
    button.id = "numberLinkButton";

    button.style.background = "yellow";

    button.addEventListener("pointerdown", function(event) {
    event.preventDefault();
    alert("LINK PRESSED");
});
}

    button.onclick = action;

    toolbar.appendChild(button);

    return button;
}


// FORMAT BUTTONS

makeToolButton("B", function() {
    document.execCommand("bold");
});

// NUMBER LINK BUTTON

makeToolButton("🔗", function() {
    alert("LINK BUTTON WORKS");
});

makeToolButton("I", function() {
    document.execCommand("italic");
});

makeToolButton("U", function() {
    document.execCommand("underline");
});

makeToolButton("S", function() {
    document.execCommand("strikeThrough");
});


toolbar.addEventListener("click", function(event) {
    alert("TOOLBAR: " + event.target.textContent);
});


// =================================
// SELECTION PANELS
// =================================

const formatPanel = document.createElement("div");

formatPanel.style.cssText = `
    display:none;
    position:fixed;
    bottom:58px;
    left:8px;
    right:8px;
    padding:13px;
    background:white;
    border:1px solid #dce3ed;
    border-radius:12px;
    box-shadow:0 3px 15px rgba(0,0,0,0.18);
    z-index:1000003;
    box-sizing:border-box;
`;

noteView.appendChild(formatPanel);

function closeFormatPanel() {
    formatPanel.style.display = "none";
}


function showColorPanel(title, colors, command, anchorButton) {

    formatPanel.innerHTML = "";

    const rect = anchorButton.getBoundingClientRect();

    formatPanel.style.cssText = `
        display:flex;
        position:fixed;
        flex-direction:column;
        align-items:center;
        gap:6px;
        width:48px;
        height:auto;
        padding:6px;
        box-sizing:border-box;
        left:${rect.left + rect.width / 2 - 24}px;
        bottom:${window.innerHeight - rect.top + 5}px;
        background:white;
        border:1px solid #cbd5e1;
        border-radius:9px;
        box-shadow:0 3px 12px rgba(0,0,0,0.2);
        z-index:1000005;
    `;

    colors.forEach(function(color) {

        const colorButton = document.createElement("button");

        colorButton.type = "button";

        colorButton.style.cssText = `
            width:32px;
            height:32px;
            min-width:32px;
            border-radius:50%;
            border:1px solid #cbd5e1;
            background:${color};
            padding:0;
        `;

        colorButton.addEventListener("pointerdown", function(e) {
            e.preventDefault();
        });

        colorButton.onclick = function() {

    restoreNoteSelection();

    document.execCommand(command, false, color);

    
    closeFormatPanel();
};

        formatPanel.appendChild(colorButton);
    });

    // NONE / DEFAULT BUTTON

    const clearButton = document.createElement("button");

    clearButton.type = "button";
    clearButton.textContent = "✕";

    clearButton.style.cssText = `
        width:32px;
        height:32px;
        border:1px solid #cbd5e1;
        border-radius:50%;
        background:white;
        color:#64748b;
        font-size:18px;
    `;

    clearButton.addEventListener("pointerdown", function(e) {
        e.preventDefault();
    });

    clearButton.onclick = function() {

        restoreNoteSelection();

        if (command === "hiliteColor") {
            document.execCommand("hiliteColor", false, "transparent");
        } else {
            document.execCommand("foreColor", false, "#172b46");
        }

        closeFormatPanel();
    };

    formatPanel.appendChild(clearButton);
}






// HIGHLIGHT BUTTON

const highlightButton = makeToolButton("🖍", function() {

    if (formatPanel.style.display === "block") {
        closeFormatPanel();
        return;
    }

    showColorPanel(
    "",
    [
        "#fff176",
        "#ffb6c1",
        "#a5d6a7",
        "#90caf9",
        "#ce93d8",
        "#ffcc80"
    ],
    "hiliteColor",
    highlightButton
);
});

// TEXT COLOUR BUTTON

const textColorButton = makeToolButton("🎨", function() {

    if (formatPanel.style.display === "block") {
        closeFormatPanel();
        return;
    }

    showColorPanel(
    "",
    [
        "#172b46",
        "#df4545",
        "#2878c8",
        "#299b68",
        "#8756c5",
        "#e67e22"
    ],
    "foreColor",
    textColorButton
);
});

    
// FONT SIZE BUTTON

const fontSizeButton = makeToolButton("18", function() {

    formatPanel.innerHTML = "";

    if (!restoreNoteSelection()) {
        alert("Please select a word first.");
        closeFormatPanel();
        return;
    }

    const selection = window.getSelection();

    if (selection.isCollapsed) {
        alert("Please select a word first.");
        closeFormatPanel();
        return;
    }

    const range = selection.getRangeAt(0);

    if (!noteBody.contains(range.commonAncestorContainer)) {
        closeFormatPanel();
        return;
    }

    // CREATE LIVE PREVIEW

    const previewSpan = document.createElement("span");

    previewSpan.appendChild(range.extractContents());
    range.insertNode(previewSpan);

    const previewRange = document.createRange();
    previewRange.selectNodeContents(previewSpan);

    selection.removeAllRanges();
    selection.addRange(previewRange);

    savedNoteRange = previewRange.cloneRange();

    // POPUP POSITION

    const rect = fontSizeButton.getBoundingClientRect();

    formatPanel.style.cssText = `
        display:flex;
        position:fixed;
        flex-direction:column;
        align-items:stretch;
        gap:6px;
        width:110px;
        max-height:280px;
        padding:7px;
        box-sizing:border-box;
        left:${rect.left + rect.width / 2 - 55}px;
        bottom:${window.innerHeight - rect.top + 5}px;
        background:white;
        border:1px solid #cbd5e1;
        border-radius:9px;
        box-shadow:0 3px 12px rgba(0,0,0,0.2);
        z-index:1000005;
        overflow:hidden;
    `;

    // SCROLLABLE SIZE LIST

    const sizeList = document.createElement("div");

    sizeList.style.cssText = `
        display:flex;
        flex-direction:column;
        gap:4px;
        max-height:150px;
        overflow-y:auto;
        width:100%;
    `;

    function previewSize(size) {
        previewSpan.style.fontSize = size + "px";
    }

    [8,10,12,14,16,18,20,22,24,26,28,30,32,36,40,44,48,52,56,60]
    .forEach(function(size) {

        const sizeButton = document.createElement("button");

        sizeButton.type = "button";
        sizeButton.textContent = size;

        sizeButton.style.cssText = `
            width:100%;
            min-height:32px;
            background:white;
            color:#172b46;
            border:1px solid #d5dce5;
            border-radius:6px;
            font-size:16px;
        `;

        sizeButton.addEventListener("pointerdown", function(e) {
            e.preventDefault();
        });

        sizeButton.onclick = function() {
            previewSize(size);
        };

        sizeList.appendChild(sizeButton);
    });

    formatPanel.appendChild(sizeList);

    // CUSTOM SIZE

    const sizeInput = document.createElement("input");

    sizeInput.type = "number";
    sizeInput.placeholder = "Custom size";
    sizeInput.min = "8";
    sizeInput.max = "60";

    sizeInput.style.cssText = `
        width:100%;
        padding:9px;
        border:1px solid #cbd5e1;
        border-radius:7px;
        font-size:16px;
        box-sizing:border-box;
    `;

    sizeInput.addEventListener("input", function() {

        const size = Number(sizeInput.value);

        if (
            sizeInput.value !== "" &&
            Number.isFinite(size) &&
            size >= 8 &&
            size <= 60
        ) {
            previewSize(size);
        }
    });

    formatPanel.appendChild(sizeInput);

    // APPLY BUTTON

    const applyButton = document.createElement("button");

    applyButton.textContent = "Apply";

    applyButton.style.cssText = `
        width:100%;
        padding:9px;
        background:#24558b;
        color:white;
        border:none;
        border-radius:7px;
        font-weight:bold;
    `;

    applyButton.addEventListener("pointerdown", function(e) {
        e.preventDefault();
    });

    applyButton.onclick = function() {

        if (sizeInput.value !== "") {

            const size = Number(sizeInput.value);

            if (!Number.isFinite(size) || size < 8 || size > 60) {
                alert("Please enter a size from 8 to 60.");
                return;
            }

            previewSize(size);
        }

        closeFormatPanel();
    };

    formatPanel.appendChild(applyButton);

    // CANCEL BUTTON

    const cancelButton = document.createElement("button");

    cancelButton.textContent = "Cancel";

    cancelButton.style.cssText = `
        width:100%;
        padding:9px;
        background:white;
        color:#172b46;
        border:1px solid #cbd5e1;
        border-radius:7px;
        font-weight:bold;
    `;

    cancelButton.addEventListener("pointerdown", function(e) {
        e.preventDefault();
    });

    cancelButton.onclick = function() {

        const parent = previewSpan.parentNode;

        if (parent) {

            while (previewSpan.firstChild) {
                parent.insertBefore(previewSpan.firstChild, previewSpan);
            }

            parent.removeChild(previewSpan);
        }

        savedNoteRange = null;

        closeFormatPanel();
    };

    formatPanel.appendChild(cancelButton);

});


// COMPUTER-STYLE ALIGNMENT ICONS

function setAlignmentIcon(button, type, position) {

    let lines = "";

    if (type === "horizontal") {

        const settings = {
            left: [2, 2, 2],
            center: [5, 2, 5],
            right: [8, 2, 8]
        };

        settings[position].forEach(function(x, i) {
            lines += `<line x1="${x}" y1="${5 + i * 5}"
                x2="${x + 14}" y2="${5 + i * 5}"/>`;
        });

    } else {

        const settings = {
            top: [2, 5, 8],
            middle: [7, 10, 13],
            bottom: [12, 15, 18]
        };

        settings[position].forEach(function(y) {
            lines += `<line x1="3" y1="${y}" x2="21" y2="${y}"/>`;
        });
    }

    button.innerHTML = `
        <svg width="23" height="23" viewBox="0 0 24 22"
             fill="none" stroke="currentColor"
             stroke-width="1.8" stroke-linecap="round">
            ${lines}
        </svg>
    `;
}


// HORIZONTAL ALIGNMENT BUTTON

let currentHorizontalAlign = note.textAlign || "left";

const horizontalButton = makeToolButton("", function() {

    formatPanel.innerHTML = "";

    const rect = horizontalButton.getBoundingClientRect();

    formatPanel.style.position = "fixed";
    formatPanel.style.width = "50px";
    formatPanel.style.height = "auto";
    formatPanel.style.left =
        (rect.left + rect.width / 2 - 25) + "px";
    formatPanel.style.bottom =
        (window.innerHeight - rect.top + 5) + "px";
    formatPanel.style.display = "flex";
    formatPanel.style.flexDirection = "column";
    formatPanel.style.gap = "5px";
    formatPanel.style.padding = "5px";
    formatPanel.style.boxSizing = "border-box";

    const options = ["left", "center", "right"];

    options.forEach(function(position) {

        const optionButton = document.createElement("button");

        optionButton.type = "button";

        setAlignmentIcon(
            optionButton,
            "horizontal",
            position
        );

        optionButton.style.cssText = `
            width:40px;
            height:38px;
            background:${position === currentHorizontalAlign
                ? "#dbeafe" : "white"};
            color:#172b46;
            border:1px solid #cbd5e1;
            border-radius:6px;
        `;

        optionButton.onclick = function() {

    if (!isNoteEditing) {
        closeFormatPanel();
        return;
    }

    if (!restoreNoteSelection()) {
        closeFormatPanel();
        return;
    }

    const range = savedNoteRange;

    // FIND ALL SELECTED PARAGRAPHS
    const paragraphs = Array.from(
    noteBody.querySelectorAll("p, div, li, blockquote")
);

// Include the note body itself if it contains direct text
paragraphs.push(noteBody);

    const selectedParagraphs = paragraphs.filter(function(paragraph) {

    if (!range.intersectsNode(paragraph)) {
        return false;
    }

    if (paragraph === noteBody) {
        return true;
    }

    return !paragraph.querySelector(
        "p, div, li, blockquote"
    );
});

    if (selectedParagraphs.length === 0) {
        alert("No paragraph selected.");
        closeFormatPanel();
        return;
    }

    // APPLY ALIGNMENT TO ALL SELECTED PARAGRAPHS
    selectedParagraphs.forEach(function(paragraph) {
        paragraph.style.textAlign = position;
    });

    currentHorizontalAlign = position;

    setAlignmentIcon(
        horizontalButton,
        "horizontal",
        position
    );

    closeFormatPanel();
};

        formatPanel.appendChild(optionButton);
    });

});

setAlignmentIcon(
    horizontalButton,
    "horizontal",
    currentHorizontalAlign
);


// VERTICAL ALIGNMENT BUTTON

let currentVerticalAlign = note.verticalAlign || "top";

const verticalButton = makeToolButton("", function() {

    formatPanel.innerHTML = "";

    const rect = verticalButton.getBoundingClientRect();

    formatPanel.style.position = "fixed";
    formatPanel.style.width = "50px";
    formatPanel.style.height = "auto";
    formatPanel.style.left =
        (rect.left + rect.width / 2 - 25) + "px";
    formatPanel.style.bottom =
        (window.innerHeight - rect.top + 5) + "px";
    formatPanel.style.display = "flex";
    formatPanel.style.flexDirection = "column";
    formatPanel.style.gap = "5px";
    formatPanel.style.padding = "5px";
    formatPanel.style.boxSizing = "border-box";

    const options = ["top", "middle", "bottom"];

    options.forEach(function(position) {

        const optionButton = document.createElement("button");

        optionButton.type = "button";

        setAlignmentIcon(
            optionButton,
            "vertical",
            position
        );

        optionButton.style.cssText = `
            width:40px;
            height:38px;
            background:${position === currentVerticalAlign
                ? "#dbeafe" : "white"};
            color:#172b46;
            border:1px solid #cbd5e1;
            border-radius:6px;
        `;

        optionButton.onclick = function() {

            // ONLY WORK IN EDIT MODE
if (!isNoteEditing) {
    closeFormatPanel();
    return;
}

// RESTORE SELECTED TEXT
if (!restoreNoteSelection()) {
    closeFormatPanel();
    return;
}

// FIND SELECTED PARAGRAPH
let node = savedNoteRange.startContainer;

if (node.nodeType === 3) {
    node = node.parentElement;
}

let paragraph = null;

while (node && node !== noteBody) {

    if (["P", "DIV", "LI", "BLOCKQUOTE"].includes(node.tagName)) {
        paragraph = node;
        break;
    }

    node = node.parentElement;
}

if (!paragraph) {
    alert("Please select text inside a paragraph.");
    closeFormatPanel();
    return;
}

// APPLY VERTICAL ALIGNMENT
paragraph.style.position = "relative";

paragraph.style.top =
    position === "top" ? "-4px" :
    position === "middle" ? "0px" :
    "4px";

paragraph.dataset.verticalAlign = position;

currentVerticalAlign = position;

setAlignmentIcon(
    verticalButton,
    "vertical",
    position
);

closeFormatPanel();

            setAlignmentIcon(
                verticalButton,
                "vertical",
                position
            );

            closeFormatPanel();
        };

        formatPanel.appendChild(optionButton);
    });

});

setAlignmentIcon(
    verticalButton,
    "vertical",
    currentVerticalAlign
);



// ADD ELEMENTS

noteView.appendChild(noteHeader);
noteView.appendChild(noteBody);
noteView.appendChild(toolbar);

document.body.appendChild(noteView);
});


        card.appendChild(noteHeading);
        notesList.appendChild(card);
    });
}

renderNotes();
    
    
    
    // NOTE EDITOR

newNoteButton.addEventListener("click", function() {

    const oldEditor = document.getElementById("noteEditor");
    if (oldEditor) oldEditor.remove();

    const editor = document.createElement("div");
    editor.id = "noteEditor";

    editor.style.cssText = `
        margin:14px;
        padding:15px;
        background:white;
        border:1px solid #dce3ed;
        border-radius:12px;
    `;

    const noteTitle = document.createElement("input");
    noteTitle.placeholder = "Enter note title";

    noteTitle.style.cssText = `
        width:100%;
        padding:12px;
        margin-bottom:12px;
        box-sizing:border-box;
        border:1px solid #cbd5e1;
        border-radius:8px;
        font-size:16px;
    `;

    const noteContent = document.createElement("textarea");
    noteContent.placeholder = "Write your Bible study notes here...";

    noteContent.style.cssText = `
        width:100%;
        min-height:250px;
        padding:12px;
        box-sizing:border-box;
        border:1px solid #cbd5e1;
        border-radius:8px;
        font-size:16px;
        line-height:1.7;
        resize:vertical;
    `;

    editor.appendChild(noteTitle);
    editor.appendChild(noteContent);
    
    
   // SAVE NOTE BUTTON

const saveNoteButton = document.createElement("button");

saveNoteButton.textContent = "Save Note";

saveNoteButton.style.cssText = `
    width:100%;
    padding:12px;
    margin-top:12px;
    background:#238b57;
    color:white;
    border:none;
    border-radius:8px;
    font-size:15px;
    font-weight:bold;
`;

saveNoteButton.addEventListener("click", function() {

    const titleText = noteTitle.value.trim();
    const contentText = noteContent.value.trim();

    if (!titleText || !contentText) {
        alert("Please enter a title and note.");
        return;
    }

    const editingId = editor.dataset.editingNoteId;

if (editingId) {

    const existingNote = file.notes.find(item =>
        String(item.id) === editingId
    );

    if (existingNote) {
        existingNote.title = titleText;
        existingNote.content = contentText;
    }

} else {

    file.notes.push({
        id: Date.now().toString(),
        title: titleText,
        content: contentText,
        createdAt: Date.now()
    });
}

saveCollections();

editor.remove();

renderNotes();

alert(editingId
    ? "Note updated successfully!"
    : "Note saved successfully!"
);
});

editor.appendChild(saveNoteButton);

    notebook.appendChild(editor);

    noteTitle.focus();
});
    

    document.body.appendChild(notebook);

    saveCollections();

    return;
}
        
        
       
        const oldScreen = document.getElementById("bookRemarkFullScreen");
        if (oldScreen) oldScreen.remove();

        const screen = document.createElement("div");
            screen.id = "bookRemarkFullScreen";
            
        screen.dataset.section = section;
    screen.dataset.listId = listId;
            
            
    
            const darkMode =
        localStorage.getItem("ZBC_DARK_MODE") === "true";
    
    screen.style.cssText = `
        position:fixed;
        inset:0;
        width:100%;
        height:100%;
        height:100dvh;
        background:${darkMode ? "#17212e" : "#f1f5f9"};
        color:${darkMode ? "#ffffff" : "#172b46"};
        z-index:999990;
        overflow-y:auto;
        box-sizing:border-box;
    `;
    
    
            // HEADER
    
            const header = document.createElement("div");
    
            header.style.cssText = `
                position:sticky;
                top:0;
                z-index:10;
                display:flex;
                align-items:center;
                gap:12px;
                padding:15px;
                background:#24558b;
                color:white;
                box-shadow:0 2px 6px rgba(0,0,0,0.15);
            `;
    
            const backButton = document.createElement("button");
            backButton.type = "button";
            backButton.textContent = "←";
    
            backButton.style.cssText = `
                background:transparent;
                color:white;
                border:none;
                font-size:25px;
                padding:3px 8px;
            `;
    
                backButton.addEventListener("click", function() {
        screen.remove();
        renderSectionFiles(section, listId);
    });
    
            const folderTitle = document.createElement("strong");
            folderTitle.textContent = file.name;
    
            folderTitle.style.cssText = `
                font-size:17px;
                flex:1;
                overflow-wrap:anywhere;
            `;
    
                const pageCount = document.createElement("span");
                pageCount.textContent = file.pages.length + " Pages";
                pageCount.style.fontSize = "12px";
        
                header.appendChild(backButton);
                header.appendChild(folderTitle);
                header.appendChild(pageCount);
        
                screen.appendChild(header);
        
        
                // CONTENT
        
                const content = document.createElement("div");
        
                content.style.cssText = `
                    padding:14px;
                    box-sizing:border-box;
                    width:100%;
                `;
        
        
                // =================================
                // ADD MORE PAGES BUTTON
                // =================================
        
                const addMoreButton = document.createElement("button");
        
                addMoreButton.textContent = "＋ Add More Pages";
        
                    addMoreButton.style.cssText = `
            width:100%;
            padding:13px;
            margin-bottom:16px;
            background:#238b57;
            color:white;
            border:none;
            border-radius:10px;
            font-size:14px;
            font-weight:bold;
            position:sticky;
            top:85px;
            z-index:100;
        `;
        
                
        addMoreButton.addEventListener("click", function() {
        
            const oldPopup = document.getElementById("pageConfirmPopup");
            if (oldPopup) oldPopup.remove();
        
            const selectedPages = new Set();
            
            
        const bookScreen = document.getElementById("bookRemarkFullScreen");
        
        function lockBookScreen() {
            if (bookScreen) {
                bookScreen.style.overflowY = "hidden";
        
                bookScreen.addEventListener(
                    "touchmove",
                    stopBackgroundScroll,
                    { passive: false }
                );
            }
        }
        
        function stopBackgroundScroll(event) {
            event.preventDefault();
        }
        
        function unlockBookScreen() {
            if (bookScreen) {
                bookScreen.style.overflowY = "auto";
                bookScreen.removeEventListener(
                    "touchmove",
                    stopBackgroundScroll
                );
            }
        }
            
            
        
            const popup = document.createElement("div");
            popup.id = "pageConfirmPopup";
        
            popup.style.cssText = `
                position:fixed;
                inset:0;
                z-index:1000006;
                background:rgba(0,0,0,0.6);
                display:flex;
                align-items:center;
                justify-content:center;
                padding:15px;
            `;
        
            const card = document.createElement("div");
        
            card.style.cssText = `
                width:100%;
                max-width:380px;
                max-height:85vh;
                display:flex;
                flex-direction:column;
                background:${darkMode ? "#263648" : "#ffffff"};
    color:${darkMode ? "#ffffff" : "#172b46"};
                border-radius:16px;
                padding:18px;
                box-sizing:border-box;
                overflow:hidden;
            `;
        
            const heading = document.createElement("h3");
            heading.textContent = "Add More Pages";
        
            const searchRow = document.createElement("div");
        
        searchRow.style.cssText = `
            display:flex;
            align-items:center;
            gap:8px;
            margin-bottom:14px;
        `;
        
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Enter page number";
        
        input.style.cssText = `
            flex:1;
            min-width:0;
            padding:13px;
            border:1px solid #cbd5e1;
            border-radius:9px;
            box-sizing:border-box;
            font-size:16px;
        `;
        
        const searchButton = document.createElement("button");
        searchButton.textContent = "Search";
        
        searchButton.style.cssText = `
            padding:13px 16px;
            background:#238b57;
            color:white;
            border:none;
            border-radius:9px;
            font-weight:bold;
            white-space:nowrap;
        `;
        
        searchRow.appendChild(input);
        searchRow.appendChild(searchButton);
        
            const resultsTitle = document.createElement("strong");
            resultsTitle.textContent = "Search Results";
        
            const results = document.createElement("div");
        
            results.style.cssText = `
                max-height:180px;
                min-height:70px;
                overflow-y:auto;
                border:1px solid #e2e8f0;
                border-radius:9px;
                padding:9px;
                margin-top:8px;
                margin-bottom:14px;
            `;
        
            const selectedTitle = document.createElement("strong");
            selectedTitle.textContent = "Selected Pages";
        
            const selectedList = document.createElement("div");
        
            selectedList.style.cssText = `
                max-height:100px;
                overflow-y:auto;
                display:flex;
                flex-wrap:wrap;
                gap:7px;
                margin-top:8px;
                margin-bottom:14px;
            `;
        
            function renderSelected() {
        
                selectedList.innerHTML = "";
        
                if (selectedPages.size === 0) {
                    selectedList.textContent = "No pages selected yet.";
                    return;
                }
        
                selectedPages.forEach(number => {
        
                    const item = document.createElement("button");
                    item.textContent = number + " ×";
        
                    item.style.cssText = `
                        padding:7px 10px;
                        background:#e2f5e9;
                        color:#238b57;
                        border:1px solid #238b57;
                        border-radius:7px;
                        font-weight:bold;
                    `;
        
                    item.addEventListener("click", function() {
                        selectedPages.delete(number);
                        renderSelected();
                        renderResults();
                    });
        
                    selectedList.appendChild(item);
        
                });
            }
        
            let currentResults = [];
        
            function renderResults() {
        
                results.innerHTML = "";
        
                if (currentResults.length === 0) return;
        
                currentResults.forEach(number => {
        
                    const alreadySaved = file.pages.some(saved =>
                        String(saved) === number
                    );
        
                    const row = document.createElement("label");
        
                    row.style.cssText = `
                        display:flex;
                        align-items:center;
                        gap:10px;
                        padding:11px;
                        border-bottom:1px solid #e2e8f0;
                        font-size:14px;
                    `;
        
                    const checkbox = document.createElement("input");
                    checkbox.type = "checkbox";
                    checkbox.checked = selectedPages.has(number);
                    checkbox.disabled = alreadySaved;
        
                    checkbox.style.cssText = `
                        width:19px;
                        height:19px;
                        accent-color:#238b57;
                    `;
        
                    checkbox.addEventListener("change", function() {
        
                        if (checkbox.checked) {
                            selectedPages.add(number);
                        } else {
                            selectedPages.delete(number);
                        }
        
                        renderSelected();
        
                    });
        
                    const label = document.createElement("span");
                    label.textContent = alreadySaved
                        ? number + " (Already added)"
                        : number;
        
                    row.appendChild(checkbox);
                    row.appendChild(label);
        
                    results.appendChild(row);
        
                });
            }
        
            function searchPage() {
        
                const number = input.value.trim();
        
                if (!number) {
                    results.innerHTML = "";
                    const notice = document.createElement("p");
                    notice.textContent = "Please enter a page number.";
                    notice.style.color = "#df4545";
                    results.appendChild(notice);
                    currentResults = [];
                    return;
                }
        
                const exactMatch = pages.find(page =>
                    String(page.number).toLowerCase() === number.toLowerCase()
                );
        
                let matches = [];
        
                if (exactMatch) {
        
                    matches.push(String(exactMatch.number));
        
                } else {
        
                    matches = pages
                        .filter(page =>
                            String(page.number).toLowerCase().startsWith(
                                number.toLowerCase() + "("
                            )
                        )
                        .map(page => String(page.number));
        
                }
        
                currentResults = [...new Set(matches)];
        
                if (currentResults.length === 0) {
        
                    results.innerHTML = "";
        
                    const notice = document.createElement("p");
                    notice.innerHTML =
            'Page <span style="color:#238b57;"> [ ' +
            number +
            ' ] </span> cannot be found. Please check the page number.';
        
                    notice.style.cssText = `
                        color:#df4545;
                        font-size:13px;
                        font-weight:bold;
                        margin:8px 0;
                    `;
        
                    results.appendChild(notice);
                    return;
                }
        
                renderResults();
            }
        
            searchButton.addEventListener("click", searchPage);
        
            input.addEventListener("keydown", function(event) {
                if (event.key === "Enter") {
                    event.preventDefault();
                    searchPage();
                }
            });
    
        const confirmButton = document.createElement("button");
        confirmButton.textContent = "Confirm All";
    
        confirmButton.style.cssText = `
            width:100%;
            padding:13px;
            background:#238b57;
            color:white;
            border:none;
            border-radius:9px;
            font-weight:bold;
        `;
    
        confirmButton.addEventListener("click", function() {
    
            let added = 0;
    
            selectedPages.forEach(number => {
    
                const alreadySaved = file.pages.some(saved =>
                    String(saved) === number
                );
    
                if (!alreadySaved) {
                    file.pages.push(number);
                    added++;
                }
    
            });
    
            saveCollections();
    
            popup.remove();
    
            refreshFolder();
    
            alert(added + " page(s) added.");
    
        });
    
        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
    
        cancelButton.style.cssText = `
            width:100%;
            padding:12px;
            margin-top:8px;
            background:#e8eef5;
            color:#173b63;
            border:none;
            border-radius:9px;
            font-weight:bold;
        `;
    
        cancelButton.addEventListener("click", function() {
            popup.remove();
    unlockBookScreen();
        });
    
        card.appendChild(heading);
        card.appendChild(searchRow);
        card.appendChild(resultsTitle);
        card.appendChild(results);
        card.appendChild(selectedTitle);
        card.appendChild(selectedList);
        card.appendChild(confirmButton);
        card.appendChild(cancelButton);
    
        popup.appendChild(card);
        lockBookScreen();
    document.body.appendChild(popup);
    
        renderSelected();
    
    });
    
    
            content.appendChild(addMoreButton);
    
    
        // =================================
        // EMPTY FOLDER
        // =================================

        if (file.pages.length === 0) {

            const empty = document.createElement("p");

            empty.textContent = "No pages saved in this folder yet.";

            empty.style.cssText = `
                text-align:center;
                margin-top:40px;
                color:#777;
            `;

            content.appendChild(empty);
        }


        // =================================
        // DISPLAY PAGES
        // =================================

        [...file.pages].reverse().forEach(number => {

            const page = pages.find(item =>
                String(item.number) === String(number)
            );

            const card = document.createElement("div");

            card.style.cssText = `
                width:100%;
                padding:15px;
                margin-bottom:14px;
                border:1px solid #dce3ed;
                border-radius:12px;
                background:${darkMode ? "#263648" : "white"};
color:${darkMode ? "#ffffff" : "#172b46"};
                box-sizing:border-box;
                box-shadow:0 2px 5px rgba(0,0,0,0.04);
            `;


            // PAGE TITLE AND STAR BADGE

            const titleRow = document.createElement("div");

            titleRow.style.cssText = `
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:8px;
                flex-wrap:wrap;
                margin-bottom:10px;
            `;

            const pageTitle = document.createElement("strong");
            
           pageTitle.style.color = darkMode ? "#ffffff" : "#172b46";
            
            pageTitle.textContent = "No. " + number;

            titleRow.appendChild(pageTitle);

            const colourName = starredPages[String(number)];
            const highlightHex = starColours[colourName];

            const colourBadge = document.createElement("span");

            if (colourName && highlightHex) {

                colourBadge.textContent = "★ " + colourName;

                colourBadge.style.cssText = `
                    padding:5px 10px;
                    border-radius:20px;
                    background:${highlightHex}22;
                    color:${highlightHex};
                    border:1px solid ${highlightHex};
                    font-size:12px;
                    font-weight:bold;
                `;

            } else {

                colourBadge.textContent = "No highlight";

                colourBadge.style.cssText = `
                    padding:5px 10px;
                    border-radius:20px;
                    background:${darkMode ? "#35495e" : "#f0f2f5"};
color:${darkMode ? "#ffffff" : "#777"};
                    font-size:12px;
                `;
            }

            titleRow.appendChild(colourBadge);
            card.appendChild(titleRow);


            // PAGE WORDS

            const words = document.createElement("p");

            if (page) {
                words.textContent = Array.isArray(page.words)
                    ? page.words.join(" ")
                    : (page.words || "");
            } else {
                words.textContent = "Page information not found.";
            }

            words.style.cssText = `
                font-size:14px;
                line-height:1.6;
                margin:5px 0 12px;
                
               color:${darkMode ? "#ffffff" : "#172b46"};
                
            `;

            card.appendChild(words);


            // =================================
            // ACTION BUTTONS ROW
            // =================================

            const buttonsRow = document.createElement("div");

            buttonsRow.style.cssText = `
                display:flex;
                flex-wrap:wrap;
                gap:8px;
                width:100%;
                margin-top:10px;
            `;


            // =================================
            // GIVE STAR
            // =================================

            const starButton = document.createElement("button");

            starButton.textContent = "★ Give Star";

            styleFolderButton(
                starButton,
                "#fff8df",
                "#a87900",
                "#e4c45e"
            );

            






starButton.addEventListener("click", function() {
console.log("FOLDER PAGE NUMBER:", number);
console.log("FOLDER PAGE DATA:", page);

    
        const currentColour = starredPages[String(number)];
    
        const options = Object.entries(starColours).map(
            ([colour, hex]) => ({
                value: colour,
                label: colour,
                color: hex,
                icon: "★",
                isCurrent: colour === currentColour
            })
        );
    
        showSelectDialog(
            "Give Star",
            "Choose a highlight colour for No. " + number,
            options,
            function(selectedOptions) {
    
                if (!selectedOptions || !selectedOptions.length) return;
    
                const selectedColour = selectedOptions[0];
                const colour = selectedColour.value;
    
                if (!starColours[colour]) return;
    
                const confirmChoice = confirm(
                    "Confirm your choice?\n\n" +
                    "Page: No. " + number +
                    "\nColour: " + colour
                );
    
                if (!confirmChoice) return;
                
                
                
                
                
                
    
                
                    /// // SAVE STAR COLOUR GLOBALLY

updateStarColour(number, colour);

// UPDATE STAR BADGE IMMEDIATELY
const colourName = starredPages[String(number)];
const highlightHex = starColours[colourName];

colourBadge.textContent = "★ " + colourName;

colourBadge.style.cssText = `
    padding:5px 10px;
    border-radius:20px;
    background:${highlightHex}22;
    color:${highlightHex};
    border:1px solid ${highlightHex};
    font-size:12px;
    font-weight:bold;
`;

// SUCCESS MESSAGE
alert(
    "Star colour updated!\n\n" +
    "Page: No. " + number +
    "\nColour: " + colour
);

            }
        );
    });






            buttonsRow.appendChild(starButton);


            // =================================
            // ADD TO NOTED
            // =================================

            const notedButton = document.createElement("button");

            notedButton.textContent = "＋ Add to Noted";

            styleFolderButton(
                notedButton,
                "#e8f7ed",
                "#237b46",
                "#9bd4ad"
            );

            
notedButton.addEventListener("click", function() {

    const notedFiles = collections.filter(item =>
        item.section === "Noted"
    );

    if (notedFiles.length === 0) {
        alert("Please create a Noted file first.");
        return;
    }

    const pageNumber = String(number);

    const options = notedFiles.map(item => ({
        value: String(item.id),
        label: item.name,
        color: /^#[0-9a-f]{6}$/i.test(item.color)
            ? item.color
            : "#2878c8",
        icon: "📁",
        alreadyAdded: Array.isArray(item.pages) &&
            item.pages.some(saved =>
                String(saved) === pageNumber
            )
    }));

    showSelectDialog(
        "Add to Noted",
        "Choose one or more folders for No. " + number,
        options,
        function(selectedOptions) {

            const selectedFiles = [];
            let addedCount = 0;

            selectedOptions.forEach(option => {

                const selectedFile = collections.find(item =>
                    String(item.id) === String(option.value) &&
                    item.section === "Noted"
                );

                if (!selectedFile) return;

                if (!Array.isArray(selectedFile.pages)) {
                    selectedFile.pages = [];
                }

                const alreadySaved = selectedFile.pages.some(
                    saved => String(saved) === pageNumber
                );

                if (!alreadySaved) {
                    selectedFile.pages.push(pageNumber);
                    addedCount++;
                }

                selectedFiles.push({
                    name: selectedFile.name,
                    color: option.color,
                    alreadyAdded: alreadySaved
                });
            });

            if (addedCount > 0) {
                saveCollections();
            }

            const folderNames = selectedFiles.map(item =>
                (item.alreadyAdded ? "✓ Already added: " : "✓ Added: ") +
                item.name
            ).join("\n");

            alert(
                "Page No. " + number +
                "\n\nSuccessfully added to " +
                addedCount + " new folder(s)." +
                "\n\nSaved locations:\n" +
                folderNames
            );
        }
    );
});


            buttonsRow.appendChild(notedButton);


            // =================================
            // VIEW IMAGE
            // =================================

            if (page && page.image) {

                const viewButton = document.createElement("button");

                viewButton.textContent = "View Image";

                styleFolderButton(
                    viewButton,
                    "#2878c8",
                    "white",
                    "#2878c8"
                );

                viewButton.addEventListener("click", function() {

                    zoomImage(page.image, "");

                    // Keep image viewer above the folder screen
                    const viewers = document.querySelectorAll(".image-viewer");

                    const viewer = viewers[viewers.length - 1];

                    if (viewer) {
                        viewer.style.zIndex = "1000001";
                    }
                });

                buttonsRow.appendChild(viewButton);
            }


            card.appendChild(buttonsRow);


            // =================================
            // MORE OPTIONS
            // =================================

            const more = document.createElement("details");

            more.style.cssText = `
                margin-top:12px;
                text-align:right;
            `;

            const summary = document.createElement("summary");

            summary.textContent = "⋯ More Options";

            summary.style.cssText = `
                display:inline-block;
                padding:8px 12px;
                background:${darkMode ? "#35495e" : "#f0f3f8"};
color:${darkMode ? "#ffffff" : "#173b63"};
                border-radius:8px;
                font-size:13px;
                font-weight:bold;
                cursor:pointer;
                list-style:none;
            `;

            more.appendChild(summary);


            // REMOVE PAGE

            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.textContent = "Remove Page";

            removeButton.style.cssText = `
                display:block;
                width:100%;
                padding:11px;
                margin-top:8px;
                background:#c43d3d;
                color:white;
                border:none;
                border-radius:8px;
                font-weight:bold;
            `;

            removeButton.addEventListener("click", function(event) {

                event.preventDefault();

                showFolderDialog(
                    "Remove Page?",
                    "Remove No. " + number + " from this folder?",
                    null,
                    null,
                    function() {

                        file.pages = file.pages.filter(saved =>
                            String(saved) !== String(number)
                        );

                        saveCollections();

                        refreshFolder();
                    }
                );
            });

            more.appendChild(removeButton);

            card.appendChild(more);

            content.appendChild(card);

        });

        screen.appendChild(content);
        document.body.appendChild(screen);

        return;
    }


    // =================================
    // REMOVE PAGE
    // =================================

    if (action === "remove-page") {

        showFolderDialog(
            "Remove Page?",
            "Are you sure you want to remove this page from the folder?",
            null,
            null,
            function() {

                file.pages = file.pages.filter(number =>
                    String(number) !== String(pageNumber)
                );

                saveCollections();

                handleFileAction(file.id, "view", section, listId);
            }
        );

        return;
    }


    // =================================
    // ADD PAGES
    // =================================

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

        return;
    }


    // =================================
    // RENAME
    // =================================

    if (action === "rename") {

        showFolderDialog(
            "Rename Folder",
            "Enter the new folder name:",
            "text",
            file.name,
            function(newName) {

                if (!newName || !newName.trim()) return;

                file.name = newName.trim();

                saveCollections();
                renderSectionFiles(section, listId);
            }
        );

        return;
    }


    // =================================
    // CHANGE COLOUR
    // =================================

    if (action === "color") {

        showFolderDialog(
            "Change Folder Colour",
            "Choose a new folder colour:",
            "color",
            /^#[0-9a-f]{6}$/i.test(file.color)
                ? file.color
                : "#03ff5a",
            function(newColor) {

                file.color = newColor;

                saveCollections();
                renderSectionFiles(section, listId);
            }
        );

        return;
    }


    // =================================
    // DELETE FOLDER
    // =================================

    if (action === "delete") {

        showFolderDialog(
            "Delete Folder?",
            "Are you sure you want to delete '" +
                file.name +
                "'? This action cannot be undone.",
            null,
            null,
            function() {

                collections = collections.filter(item =>
                    item.id !== id
                );

                saveCollections();
                renderSectionFiles(section, listId);
            }
        );

        return;
    }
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

        window.applyDarkMode = function(enabled) {
           document.body.classList.toggle("dark-mode", enabled);
            

    document.body.style.background =
        enabled ? "#17212e" : "#f0f3f8";

    document.body.style.color =
        enabled ? "#ffffff" : "#172b46";

    document.querySelectorAll(
        ".result, .stat, .side-nav, .side-nav *:not(.highlighted-group-heading):not(.highlighted-group-count)"
    ).forEach(element => {

    // Keep Highlighted folders in normal appearance
   if (
    element.closest("#highlightedCollectionsList") ||
    element.closest(".book-remark-card") ||
    element.closest(".file-form")
) {
    return;
}
    element.style.background =
        enabled ? "#263648" : "";

    element.style.color =
        enabled ? "#ffffff" : "";

});

    
    
    
    
    

    localStorage.setItem(
        "ZBC_DARK_MODE",
        enabled
    );
};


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

const container =
    document.querySelector(".container");


/* 30 FONT STYLES */
    const fontStyles = [
            "Arial",
        "Arial Black",
        "Calibri",
        "Cambria",
        "Courier New",
        "Comic Sans MS",
        "Fang Song",
        "Gabriola",
        "Georgia",
        "Jost",
        "Kai Ti",
        "Mongolian Baiti",
        "MV Boli",
        "Segoe Print",
        "Segoe Script",
        "Symbol",
        "Times New Roman",
        "Segoe UI Emoji",
        "Outfit",
        "NSimSun",
        "Noto Serif SC Medium",
        "MingLiU-ExtB",
        "Roboto",
        "Open Sans",
        "Lato",
        "Montserrat",
        "Poppins",
        "Merriweather",
        "Playfair Display",
        "Ubuntu",
        "Oswald",
        "Raleway",
        "Nunito",
        "Quicksand",
        "Source Sans 3",
        "Libre Baskerville",
        "Lora",
        "Crimson Text",
        "Roboto Slab",
        "Pacifico",
        "Kalam",
        "Caveat",
        "Noto Sans",
        "Open Sans",
            



];


/* POPUP ELEMENTS */

const fontSizePopup =
    document.getElementById("fontSizePopup");

const fontStylePopup =
    document.getElementById("fontStylePopup");

const fontSizeSlider =
    document.getElementById("fontSizeSlider");

const fontSizeNumber =
    document.getElementById("fontSizeNumber");

const fontStyleList =
    document.getElementById("fontStyleList");


/* LOAD SAVED SETTINGS */

let savedSize =
    localStorage.getItem("ZBC_FONT_SIZE") || "16px";

let savedStyle =
    localStorage.getItem("ZBC_FONT_STYLE") || "Noto Sans";

if (container) {
    container.style.fontSize = savedSize;
    container.style.fontFamily = savedStyle;
}


/* OPEN TEXT SIZE POPUP */

document.getElementById("openFontSize")
    .addEventListener("click", function () {

        const size = parseInt(savedSize) || 16;

        fontSizeSlider.value = size;
        fontSizeNumber.value = size;

        fontSizePopup.hidden = false;
    });


/* SYNC SIZE SLIDER AND NUMBER */

fontSizeSlider.addEventListener("input", function () {
    fontSizeNumber.value = this.value;
});

fontSizeNumber.addEventListener("input", function () {

    if (this.value !== "") {
        const size = Math.max(
            8,
            Math.min(50, Number(this.value))
        );

        fontSizeSlider.value = size;
    }
});


/* APPLY TEXT SIZE */

document.getElementById("applyFontSize")
    .addEventListener("click", function () {

        let size = Number(fontSizeNumber.value);

        if (!Number.isFinite(size)) {
            size = 16;
        }

        size = Math.max(8, Math.min(50, size));

        savedSize = size + "px";

        if (container) {
            container.style.fontSize = savedSize;
        }

        localStorage.setItem(
            "ZBC_FONT_SIZE",
            savedSize
        );

        fontSizePopup.hidden = true;
    });


/* CLOSE TEXT SIZE POPUP */

document.getElementById("closeFontSize")
    .addEventListener("click", function () {
        fontSizePopup.hidden = true;
    });


/* CREATE FONT STYLE LIST */

function renderFontStyles() {

    fontStyleList.innerHTML = "";

    fontStyles.forEach(function (font) {

        const option = document.createElement("div");

        option.className = "font-style-option";

        option.textContent = font;
option.style.textAlign = "center";

        option.style.fontFamily = font;

        if (font === savedStyle) {
            option.classList.add("selected");
        }

        option.addEventListener("click", function () {

            savedStyle = font;

            renderFontStyles();
        });

        fontStyleList.appendChild(option);

    });
}


/* OPEN FONT STYLE POPUP */

document.getElementById("openFontStyle")
    .addEventListener("click", function () {

        renderFontStyles();

        fontStylePopup.hidden = false;
    });


/* APPLY FONT STYLE */

document.getElementById("applyFontStyle")
    .addEventListener("click", function () {

        if (container) {
            container.style.fontFamily = savedStyle;
        }

        localStorage.setItem(
            "ZBC_FONT_STYLE",
            savedStyle
        );

        fontStylePopup.hidden = true;
    });


/* CLOSE FONT STYLE POPUP */

document.getElementById("closeFontStyle")
    .addEventListener("click", function () {
        fontStylePopup.hidden = true;
    });



/* HTML ESCAPE */

function escapeHTML(text) {

    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    




}
// CLEAR WHOLE SEARCH WORD
document.getElementById("clearSearch").addEventListener("click", function() {

    document.getElementById("search").value = "";

    currentResultsPage = 1;
    previousSearchQuery = "";

    searchPages();

    document.getElementById("search").focus();

});




// =============================================
// ANDROID PHONE BACK BUTTON NAVIGATION
// =============================================

// Create one browser-history entry for the app.
history.pushState(
    { tedimBackGuard: true },
    "",
    location.href
);

window.addEventListener("popstate", function () {

    // 1. CLOSE IMAGE VIEWER
    const imageViewer = document.querySelector(".image-viewer");

    if (imageViewer) {
        imageViewer.remove();

        history.pushState(
            { tedimBackGuard: true },
            "",
            location.href
        );

        return;
    }

    // 2. CLOSE OPEN FOLDER
    const folderScreen = document.getElementById(
        "bookRemarkFullScreen"
    );

    if (folderScreen) {

        const backButton = Array.from(
            folderScreen.querySelectorAll("button")
        ).find(button =>
            button.textContent.toLowerCase().includes("back")
        );

        if (backButton) {
            backButton.click();

            history.pushState(
                { tedimBackGuard: true },
                "",
                location.href
            );
        }

        return;
    }

    // 3. SECTION CONTENT → SIDEBAR MENU
    const sectionContent = document.getElementById(
        "sectionContent"
    );

    if (sectionContent && !sectionContent.hidden) {

        const backButton = document.getElementById("backToMenu");

        if (backButton) {
            backButton.click();
        }

        history.pushState(
            { tedimBackGuard: true },
            "",
            location.href
        );

        return;
    }

    // 4. SIDEBAR MENU → MAIN SEARCH
    const sideNav = document.getElementById("sideNav");

    if (sideNav && sideNav.classList.contains("active")) {

        if (typeof closeSidebar === "function") {
            closeSidebar();
        }

        history.pushState(
            { tedimBackGuard: true },
            "",
            location.href
        );

        return;
    }

    // 5. MAIN SEARCH
    // Do not add another history entry.
    // Allow Android / the app host to handle Back.
});
