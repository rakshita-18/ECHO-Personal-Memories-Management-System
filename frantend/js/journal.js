/* ==========================================
   USER
========================================== */

const loggedIn =
    localStorage.getItem("echoLoggedIn");

if (loggedIn !== "true") {

    window.location.href = "login.html";

}


const user =
    JSON.parse(
        localStorage.getItem("echoUser")
    );


if (!user) {

    window.location.href = "login.html";

}


/* ==========================================
   USER DISPLAY
========================================== */

const userNameElement =
    document.getElementById("userName");

if (userNameElement) {

    userNameElement.textContent =
        user.name;

}


const topUserInitial =
    document.getElementById("topUserInitial");

if (topUserInitial) {

    topUserInitial.textContent =
        user.name
            .charAt(0)
            .toUpperCase();

}


const profileInitial =
    document.getElementById("profileInitial");


if (
    profileInitial &&
    user.profileImage
) {

    profileInitial.style.backgroundImage =
        user.profileImage;

    profileInitial.style.backgroundSize =
        "cover";

    profileInitial.style.backgroundPosition =
        "center";

    profileInitial.textContent = "";

}


/* ==========================================
   VARIABLES
========================================== */

let selectedMood = "neutral";

let selectedFont = "dm";

let selectedTextColor =
    "#293129";

let selectedBackground =
    "paper";

let editingId = null;


/* ==========================================
   GET USER JOURNALS
========================================== */

async function getJournals() {

    const response =
        await fetch(
            `http://localhost:8080/api/journals?userId=${user.id}`
        );


    if (!response.ok) {

        throw new Error(
            "Failed to load journals"
        );

    }


    return await response.json();

}


/* ==========================================
   OPEN EDITOR
========================================== */

function openJournalEditor(
    journal = null
) {

    document
        .getElementById("journalModal")
        .classList
        .add("show");


    /* EDIT */

    if (journal) {

        editingId =
            journal.id;


        document
            .getElementById("editorTitle")
            .textContent =
            "Edit Journal";


        document
            .getElementById("journalTitle")
            .value =
            journal.title || "";


        document
            .getElementById("journalContent")
            .value =
            journal.content || "";


        document
            .getElementById("pinJournal")
            .checked =
            journal.pinned;


        selectedMood =
            journal.mood || "neutral";


        selectedFont =
            journal.font || "dm";


        selectedTextColor =
            journal.textColor ||
            "#293129";


        selectedBackground =
            journal.background ||
            "paper";


        updateEditorSelection();

    }


    /* NEW JOURNAL */

    else {

        editingId = null;


        document
            .getElementById("editorTitle")
            .textContent =
            "New Journal";


        document
            .getElementById("journalTitle")
            .value = "";


        document
            .getElementById("journalContent")
            .value = "";


        document
            .getElementById("pinJournal")
            .checked = false;


        selectedMood =
            "neutral";


        selectedFont =
            "dm";


        selectedTextColor =
            "#293129";


        selectedBackground =
            "paper";


        updateEditorSelection();

    }

}


/* ==========================================
   CLOSE EDITOR
========================================== */

function closeJournalEditor() {

    document
        .getElementById("journalModal")
        .classList
        .remove("show");


    editingId = null;

}


/* ==========================================
   SELECT MOOD
========================================== */

function selectMood(mood) {

    selectedMood = mood;


    document
        .querySelectorAll(".mood-btn")
        .forEach(button => {

            button.classList
                .remove("selected");


            if (
                button.dataset.mood === mood
            ) {

                button.classList
                    .add("selected");

            }

        });

}


/* ==========================================
   SELECT FONT
========================================== */

function selectFont(font) {

    selectedFont = font;


    document
        .querySelectorAll(".font-option")
        .forEach(button => {

            button.classList
                .remove("active");

        });


    const fontButtons =
        document
            .querySelectorAll(
                ".font-option"
            );


    const fontNames = [

        "dm",

        "playfair",

        "caveat",

        "baskerville",

        "mono"

    ];


    const index =
        fontNames.indexOf(font);


    if (index >= 0) {

        if (fontButtons[index]) {

            fontButtons[index]
                .classList
                .add("active");

        }

    }

}


/* ==========================================
   TEXT COLOR
========================================== */

function selectTextColor(
    color,
    element
) {

    selectedTextColor =
        color;


    document
        .querySelectorAll(".color-btn")
        .forEach(button => {

            button.classList
                .remove("active");

        });


    if (element) {

        element.classList
            .add("active");

    }

}


/* ==========================================
   BACKGROUND
========================================== */

function selectBackground(
    background,
    element
) {

    selectedBackground =
        background;


    document
        .querySelectorAll(
            ".background-option"
        )
        .forEach(button => {

            button.classList
                .remove("active");

        });


    if (element) {

        element.classList
            .add("active");

    }

}


/* ==========================================
   UPDATE EDITOR SELECTION
========================================== */

function updateEditorSelection() {

    selectMood(
        selectedMood
    );


    selectFont(
        selectedFont
    );


    /* TEXT COLOR */

    document
        .querySelectorAll(".color-btn")
        .forEach(button => {

            button.classList
                .remove("active");

        });


    const colorMap = {

        "#293129": 0,

        "#765548": 1,

        "#526b53": 2,

        "#536779": 3,

        "#665774": 4

    };


    const colorIndex =
        colorMap[
            selectedTextColor
        ];


    if (
        colorIndex !== undefined
    ) {

        const colorButtons =
            document
                .querySelectorAll(
                    ".color-btn"
                );


        if (colorButtons[colorIndex]) {

            colorButtons[colorIndex]
                .classList
                .add("active");

        }

    }


    /* BACKGROUND */

    document
        .querySelectorAll(
            ".background-option"
        )
        .forEach(button => {

            button.classList
                .remove("active");

        });


    const bgNames = [

        "paper",

        "cream",

        "green",

        "blue",

        "dark",

        "lavender"

    ];


    const bgIndex =
        bgNames.indexOf(
            selectedBackground
        );


    if (bgIndex >= 0) {

        const backgroundButtons =
            document
                .querySelectorAll(
                    ".background-option"
                );


        if (
            backgroundButtons[bgIndex]
        ) {

            backgroundButtons[bgIndex]
                .classList
                .add("active");

        }

    }

}


/* ==========================================
   SAVE JOURNAL
   CREATE + EDIT
========================================== */

async function saveJournal() {

    const title =
        document
            .getElementById(
                "journalTitle"
            )
            .value
            .trim();


    const content =
        document
            .getElementById(
                "journalContent"
            )
            .value
            .trim();


    const pinned =
        document
            .getElementById(
                "pinJournal"
            )
            .checked;


    /* VALIDATION */

    if (title === "") {

        alert(
            "Please enter a journal title."
        );

        return;

    }


    if (content === "") {

        alert(
            "Please write something."
        );

        return;

    }


    /* JOURNAL DATA */

    const journalData = {

        title: title,

        content: content,

        mood: selectedMood,

        font: selectedFont,

        textColor:
            selectedTextColor,

        background:
            selectedBackground,

        pinned: pinned

    };


    try {

        let response;


        /* ==================================
           EDIT EXISTING JOURNAL
        ================================== */

        if (editingId) {

            response =
                await fetch(

                    `http://localhost:8080/api/journals/${editingId}?userId=${user.id}`,

                    {

                        method: "PUT",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body:
                            JSON.stringify(
                                journalData
                            )

                    }

                );

        }


        /* ==================================
           CREATE NEW JOURNAL
        ================================== */

        else {

            response =
                await fetch(

                    `http://localhost:8080/api/journals?userId=${user.id}`,

                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body:
                            JSON.stringify(
                                journalData
                            )

                    }

                );

        }


        /* ==================================
           CHECK RESPONSE
        ================================== */

        if (!response.ok) {

            const error =
                await response.text();


            alert(
                error ||
                "Failed to save journal."
            );


            return;

        }


        /* ==================================
           SUCCESS
        ================================== */

        editingId = null;


        closeJournalEditor();


        await renderJournals();


        alert(
            "Journal saved successfully! ✦"
        );


    }


    catch (error) {

        console.error(
            "Journal save error:",
            error
        );


        alert(
            "Cannot connect to ECHO backend. Make sure Spring Boot is running."
        );

    }

}


/* ==========================================
   DELETE JOURNAL
========================================== */

async function deleteJournal(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this journal?"
        );


    if (!confirmDelete) {

        return;

    }


    try {

        const response =
            await fetch(

                `http://localhost:8080/api/journals/${id}?userId=${user.id}`,

                {

                    method: "DELETE"

                }

            );


        if (!response.ok) {

            const error =
                await response.text();


            alert(
                error ||
                "Failed to delete journal."
            );


            return;

        }


        await renderJournals();


    }


    catch (error) {

        console.error(
            "Delete journal error:",
            error
        );


        alert(
            "Cannot connect to ECHO backend."
        );

    }

}


/* ==========================================
   TOGGLE PIN
========================================== */

async function togglePin(id) {

    try {

        const response =
            await fetch(

                `http://localhost:8080/api/journals/${id}/pin?userId=${user.id}`,

                {

                    method: "PUT"

                }

            );


        if (!response.ok) {

            const error =
                await response.text();


            alert(
                error ||
                "Failed to update pin."
            );


            return;

        }


        await renderJournals();


    }


    catch (error) {

        console.error(
            "Pin error:",
            error
        );


        alert(
            "Cannot connect to ECHO backend."
        );

    }

}


/* ==========================================
   MOOD EMOJI
========================================== */

function getMoodEmoji(mood) {

    const moods = {

        happy: "😊",

        calm: "😌",

        neutral: "😐",

        sad: "😔",

        angry: "😡"

    };


    return (
        moods[mood] ||
        "😐"
    );

}


/* ==========================================
   FONT
========================================== */

function getFont(font) {

    const fonts = {

        dm:
            "'DM Sans', sans-serif",

        playfair:
            "'Playfair Display', serif",

        caveat:
            "'Caveat', cursive",

        baskerville:
            "'Libre Baskerville', serif",

        mono:
            "'Roboto Mono', monospace"

    };


    return (

        fonts[font] ||

        "'DM Sans', sans-serif"

    );

}


/* ==========================================
   BACKGROUND
========================================== */

function getBackground(
    background
) {

    const backgrounds = {

        paper:
            "#f5f5ef",

        cream:
            "#f2e7d2",

        green:
            "#dfe9dc",

        blue:
            "#dfe9ed",

        dark:
            "#252c27",

        lavender:
            "#e8e1ed"

    };


    return (

        backgrounds[background] ||

        "#f5f5ef"

    );

}


/* ==========================================
   RENDER JOURNALS
========================================== */

async function renderJournals() {

    const pinnedContainer =
        document.getElementById(
            "pinnedJournals"
        );


    const journalContainer =
        document.getElementById(
            "journalList"
        );


    const emptyState =
        document.getElementById(
            "emptyState"
        );


    const pinnedSection =
        document.getElementById(
            "pinnedSection"
        );


    const searchInput =
        document.getElementById(
            "searchInput"
        );


    const moodFilter =
        document.getElementById(
            "moodFilter"
        );


    const search =
        searchInput
            ? searchInput.value
                .toLowerCase()
            : "";


    const mood =
        moodFilter
            ? moodFilter.value
            : "all";


    try {

        /* ==================================
           GET FROM SPRING BOOT
        ================================== */

        const allJournals =
            await getJournals();


        /* ==================================
           SEARCH + MOOD FILTER
        ================================== */

        let journals =
            allJournals.filter(
                journal => {

                    const title =
                        journal.title ||
                        "";


                    const content =
                        journal.content ||
                        "";


                    const matchesSearch =

                        title
                            .toLowerCase()
                            .includes(search)

                        ||

                        content
                            .toLowerCase()
                            .includes(search);


                    const matchesMood =

                        mood === "all"

                        ||

                        journal.mood ===
                            mood;


                    return (

                        matchesSearch &&

                        matchesMood

                    );

                }
            );


        /* ==================================
           PINNED FIRST
        ================================== */

        journals.sort(
            (a, b) => {

                if (
                    a.pinned ===
                    b.pinned
                ) {

                    return (

                        new Date(
                            b.createdAt
                        )

                        -

                        new Date(
                            a.createdAt
                        )

                    );

                }


                return a.pinned
                    ? -1
                    : 1;

            }
        );


        /* ==================================
           SEPARATE PINNED
        ================================== */

        const pinned =
            journals.filter(
                journal =>
                    journal.pinned
            );


        const normal =
            journals.filter(
                journal =>
                    !journal.pinned
            );


        /* ==================================
           CLEAR OLD CARDS
        ================================== */

        if (pinnedContainer) {

            pinnedContainer
                .innerHTML = "";

        }


        if (journalContainer) {

            journalContainer
                .innerHTML = "";

        }


        /* ==================================
           PINNED CARDS
        ================================== */

        pinned.forEach(
            journal => {

                if (pinnedContainer) {

                    pinnedContainer
                        .innerHTML +=
                        createJournalCard(
                            journal
                        );

                }

            }
        );


        /* ==================================
           NORMAL CARDS
        ================================== */

        normal.forEach(
            journal => {

                if (journalContainer) {

                    journalContainer
                        .innerHTML +=
                        createJournalCard(
                            journal
                        );

                }

            }
        );


        /* ==================================
           PINNED SECTION
        ================================== */

        if (pinnedSection) {

            if (pinned.length > 0) {

                pinnedSection.style.display =
                    "block";

            }

            else {

                pinnedSection.style.display =
                    "none";

            }

        }


        /* ==================================
           EMPTY STATE
        ================================== */

        if (emptyState) {

            if (journals.length === 0) {

                emptyState.style.display =
                    "block";

            }

            else {

                emptyState.style.display =
                    "none";

            }

        }


        /* ==================================
           JOURNAL COUNT
        ================================== */

        const journalCount =
            document.getElementById(
                "journalCount"
            );


        if (journalCount) {

            journalCount.textContent =

                `${journals.length} ${
                    journals.length === 1
                        ? "entry"
                        : "entries"
                }`;

        }

    }


    catch (error) {

        console.error(
            "Load journals error:",
            error
        );


        if (emptyState) {

            emptyState.style.display =
                "block";

        }

        console.error(
            "Could not load journals from backend."
        );

    }

}


/* ==========================================
   CREATE JOURNAL CARD
========================================== */

function createJournalCard(
    journal
) {

    const date =
        new Date(
            journal.createdAt
        );


    const formattedDate =
        date.toLocaleDateString(
            "en-IN",
            {

                day: "numeric",

                month: "short",

                year: "numeric"

            }
        );


    const bg =
        getBackground(
            journal.background
        );


    const textColor =
        journal.textColor ||
        "#293129";


    const font =
        getFont(
            journal.font
        );


    const cardContent =
        escapeHTML(
            journal.content ||
            ""
        );


    return `

        <article

            class="journal-card"

            style="
                background:${bg};
                color:${textColor};
                font-family:${font};
            "

        >


            <button

                class="card-pin"

                onclick="
                    event.stopPropagation();
                    togglePin('${journal.id}')
                "

                title="${
                    journal.pinned
                        ? "Unpin"
                        : "Pin"
                }"

            >

                ${
                    journal.pinned
                        ? "📌"
                        : "📍"
                }

            </button>


            <div class="card-date">

                ${formattedDate}

            </div>


            <div class="card-mood">

                ${getMoodEmoji(
                    journal.mood
                )}

            </div>


            <h3>

                ${escapeHTML(
                    journal.title ||
                    "Untitled"
                )}

            </h3>


            <div class="card-content">

                ${cardContent}

            </div>


            <div class="card-footer">

                <span>

                    ${
                        journal.pinned
                            ? "📌 Pinned"
                            : "Journal"
                    }

                </span>


                <div class="card-actions">


                    <button

                        onclick="
                            event.stopPropagation();
                            editJournal('${journal.id}')
                        "

                        title="Edit"

                    >

                        ✏️

                    </button>


                    <button

                        onclick="
                            event.stopPropagation();
                            deleteJournal('${journal.id}')
                        "

                        title="Delete"

                    >

                        🗑️

                    </button>


                </div>

            </div>


        </article>

    `;

}


/* ==========================================
   EDIT JOURNAL
========================================== */

async function editJournal(id) {

    try {

        const journals =
            await getJournals();


        const journal =
            journals.find(
                journal =>
                    String(journal.id) ===
                    String(id)
            );


        if (!journal) {

            alert(
                "Journal not found."
            );

            return;

        }


        openJournalEditor(
            journal
        );

    }


    catch (error) {

        console.error(
            "Edit journal error:",
            error
        );


        alert(
            "Cannot load journal. Make sure Spring Boot is running."
        );

    }

}


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHTML(text) {

    return String(text)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* ==========================================
   SEARCH
========================================== */

const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchInput) {

    searchInput.addEventListener(
        "input",
        renderJournals
    );

}


/* ==========================================
   MOOD FILTER
========================================== */

const moodFilter =
    document.getElementById(
        "moodFilter"
    );


if (moodFilter) {

    moodFilter.addEventListener(
        "change",
        renderJournals
    );

}


/* ==========================================
   INITIAL LOAD
========================================== */

renderJournals();