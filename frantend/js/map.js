/* ==========================================
   ECHO LIFE QUEST
   LEVEL + MULTIPLE MISSION CRUD
========================================== */


/* ==========================================
   LOGIN
========================================== */

const loggedIn =
    localStorage.getItem("echoLoggedIn");

if (loggedIn !== "true") {

    window.location.href =
        "login.html";
}


const user =
    JSON.parse(
        localStorage.getItem("echoUser")
    );


if (!user) {

    window.location.href =
        "login.html";
}


/* ==========================================
   USER
========================================== */

const initial =
    user.name
        .charAt(0)
        .toUpperCase();


document.getElementById(
    "userName"
).textContent =
    user.name;


document.getElementById(
    "playerName"
).textContent =
    user.name;


document.getElementById(
    "profileInitial"
).textContent =
    initial;


document.getElementById(
    "playerInitial"
).textContent =
    initial;


document.getElementById(
    "topUserInitial"
).textContent =
    initial;


/* ==========================================
   DEFAULT LEVELS
========================================== */

const defaultLevels = [

    {
        id: "level-1",
        number: 1,
        title: "The Beginning",
        description:
            "Start building the version of yourself you want to become.",
        icon: "🌱",
        effect: "confetti",
        completed: false,

        missions: [

            {
                id: "mission-1",
                title:
                    "Write your first journal entry",
                xp: 50,
                completed: false
            },

            {
                id: "mission-2",
                title:
                    "Complete one important task",
                xp: 50,
                completed: false
            },

            {
                id: "mission-3",
                title:
                    "Spend 30 minutes learning",
                xp: 50,
                completed: false
            },

            {
                id: "mission-4",
                title:
                    "Do something good for yourself",
                xp: 50,
                completed: false
            }

        ]
    },


    {
        id: "level-2",
        number: 2,
        title: "Build",
        description:
            "Turn your intentions into consistent action.",
        icon: "⚡",
        effect: "stars",
        completed: false,

        missions: [

            {
                id: "mission-5",
                title:
                    "Complete 3 important tasks",
                xp: 100,
                completed: false
            },

            {
                id: "mission-6",
                title:
                    "Learn something new",
                xp: 100,
                completed: false
            }

        ]
    },


    {
        id: "level-3",
        number: 3,
        title: "Growth",
        description:
            "Push beyond what feels comfortable.",
        icon: "💎",
        effect: "hearts",
        completed: false,

        missions: [

            {
                id: "mission-7",
                title:
                    "Finish a difficult task",
                xp: 100,
                completed: false
            },

            {
                id: "mission-8",
                title:
                    "Read 30 pages",
                xp: 100,
                completed: false
            }

        ]
    }

];


/* ==========================================
   STORAGE
========================================== */

function storageKey() {

    return (
        "echoLifeQuest_" +
        user.email
    );
}


function loadGame() {

    const saved =
        localStorage.getItem(
            storageKey()
        );


    if (saved) {

        return JSON.parse(
            saved
        );

    }


    const newGame = {

        xp: 0,

        levels:
            JSON.parse(
                JSON.stringify(
                    defaultLevels
                )
            )

    };


    saveGame(
        newGame
    );


    return newGame;
}


function saveGame(
    data
) {

    localStorage.setItem(

        storageKey(),

        JSON.stringify(
            data
        )

    );

}


let game =
    loadGame();


let selectedLevelId =
    null;


let editingLevelId =
    null;


let selectedIcon =
    "🌱";


let selectedEffect =
    "confetti";


let levelToDelete =
    null;


/* ==========================================
   PLAYER LEVEL
========================================== */

function getPlayerLevel() {

    return (
        Math.floor(
            game.xp / 500
        ) + 1
    );

}


function getCurrentXP() {

    return (
        game.xp % 500
    );

}


/* ==========================================
   UPDATE PLAYER
========================================== */

function updatePlayerUI() {

    const playerLevel =
        getPlayerLevel();


    const currentXP =
        getCurrentXP();


    document.getElementById(
        "topXP"
    ).textContent =
        game.xp + " XP";


    document.getElementById(
        "topLevel"
    ).textContent =
        playerLevel;


    document.getElementById(
        "playerLevel"
    ).textContent =
        playerLevel;


    document.getElementById(
        "currentXP"
    ).textContent =
        currentXP;


    const percentage =
        (
            currentXP /
            500
        ) * 100;


    document.getElementById(
        "xpFill"
    ).style.width =
        percentage + "%";


    const completedLevels =
        game.levels.filter(
            level =>
                level.completed
        ).length;


    let completedMissions = 0;


    game.levels.forEach(
        level => {

            level.missions.forEach(
                mission => {

                    if (
                        mission.completed
                    ) {

                        completedMissions++;

                    }

                }
            );

        }
    );


    document.getElementById(
        "completedLevels"
    ).textContent =
        completedLevels;


    document.getElementById(
        "completedMissions"
    ).textContent =
        completedMissions;

}


/* ==========================================
   LEVEL UNLOCK
========================================== */

function isLevelUnlocked(
    index
) {

    if (index === 0) {

        return true;

    }


    return Boolean(

        game.levels[
            index - 1
        ]?.completed

    );

}


/* ==========================================
   RENDER MAP
========================================== */

function renderMap() {

    const container =
        document.getElementById(
            "levelsContainer"
        );


    container.innerHTML = "";


    game.levels.forEach(
        (
            level,
            index
        ) => {

            const unlocked =
                isLevelUnlocked(
                    index
                );


            const status =
                level.completed

                    ? "completed"

                    : unlocked

                        ? "active"

                        : "locked";


            const total =
                level.missions.length;


            const completed =
                level.missions.filter(
                    mission =>
                        mission.completed
                ).length;


            const progress =
                total === 0

                    ? 0

                    : (
                        completed /
                        total
                    ) * 100;


            const top =
                60 +
                index * 170;


            const node =
                document.createElement(
                    "div"
                );


            node.className =
                "level-node " +
                status;


            node.style.top =
                top + "px";


            node.innerHTML = `

                <div class="level-island">

                    <div class="level-icon">
                        ${level.icon}
                    </div>

                    <div class="level-number">

                        LEVEL
                        ${String(
                            level.number
                        ).padStart(
                            2,
                            "0"
                        )}

                    </div>

                    <div class="level-name">

                        ${escapeHTML(
                            level.title
                        )}

                    </div>


                    ${
                        !unlocked

                            ? `
                                <div
                                    class="lock-icon">
                                    🔒
                                </div>
                              `

                            : ""
                    }


                    ${
                        level.completed

                            ? `
                                <div
                                    class="complete-badge">
                                    ✓
                                </div>
                              `

                            : ""
                    }


                    <div class="level-progress">

                        <div
                            class="level-progress-fill"
                            style="
                                width:
                                ${progress}%;
                            ">
                        </div>

                    </div>

                </div>


                <div class="level-label">

                    ${
                        level.completed

                            ? "COMPLETED"

                            : unlocked

                                ? `${completed}/${total} MISSIONS`

                                : "LOCKED"
                    }

                </div>

            `;


            node.addEventListener(
                "click",
                function () {

                    if (!unlocked) {

                        showToast(
                            "🔒 Complete the previous level first."
                        );

                        return;

                    }


                    openLevel(
                        level.id
                    );

                }
            );


            container.appendChild(
                node
            );

        }
    );


    const mapHeight =
        Math.max(

            850,

            100 +
            (
                game.levels.length *
                170
            )

        );


    container.style.minHeight =
        mapHeight + "px";


    document.getElementById(
        "lifeMap"
    ).style.minHeight =
        mapHeight + "px";


    document.getElementById(
        "mapPath"
    ).style.height =
        (
            mapHeight - 160
        ) + "px";

}


/* ==========================================
   OPEN LEVEL
========================================== */

function openLevel(
    id
) {

    const level =
        game.levels.find(
            item =>
                item.id === id
        );


    if (!level) {
        return;
    }


    selectedLevelId =
        id;


    document.getElementById(
        "modalLevelIcon"
    ).textContent =
        level.icon;


    document.getElementById(
        "modalLevelNumber"
    ).textContent =

        "LEVEL " +
        String(
            level.number
        ).padStart(
            2,
            "0"
        );


    document.getElementById(
        "modalLevelTitle"
    ).textContent =
        level.title;


    document.getElementById(
        "modalLevelDescription"
    ).textContent =
        level.description;


    renderMissions(
        level
    );


    document.getElementById(
        "levelModal"
    ).classList.add(
        "show"
    );

}


/* ==========================================
   RENDER MISSIONS
========================================== */

function renderMissions(
    level
) {

    const list =
        document.getElementById(
            "missionList"
        );


    list.innerHTML = "";


    const total =
        level.missions.length;


    const completed =
        level.missions.filter(
            mission =>
                mission.completed
        ).length;


    const progress =
        total === 0

            ? 0

            : (
                completed /
                total
            ) * 100;


    document.getElementById(
        "modalProgressText"
    ).textContent =

        completed +
        " / " +
        total;


    document.getElementById(
        "modalProgressFill"
    ).style.width =
        progress + "%";


    level.missions.forEach(
        mission => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "mission" +
                (
                    mission.completed
                        ? " completed"
                        : ""
                );


            item.innerHTML = `

                <div
                    class="mission-checkbox">

                    ${
                        mission.completed
                            ? "✓"
                            : ""
                    }

                </div>


                <div class="mission-text">

                    ${escapeHTML(
                        mission.title
                    )}

                </div>


                <div class="mission-xp">

                    +${mission.xp} XP

                </div>


                <div
                    class="mission-actions">

                    <button
                        class="mission-action edit">
                        ✏️
                    </button>

                    <button
                        class="mission-action delete">
                        🗑️
                    </button>

                </div>

            `;


            item
                .querySelector(
                    ".mission-checkbox"
                )
                .addEventListener(
                    "click",
                    function () {

                        toggleMission(
                            level.id,
                            mission.id
                        );

                    }
                );


            item
                .querySelector(
                    ".edit"
                )
                .addEventListener(
                    "click",
                    function () {

                        editMission(
                            level.id,
                            mission.id
                        );

                    }
                );


            item
                .querySelector(
                    ".delete"
                )
                .addEventListener(
                    "click",
                    function () {

                        deleteMission(
                            level.id,
                            mission.id
                        );

                    }
                );


            list.appendChild(
                item
            );

        }
    );


    const completeButton =
        document.getElementById(
            "completeLevelButton"
        );


    const allComplete =
        total > 0 &&
        completed === total;


    if (level.completed) {

        completeButton.disabled =
            true;

        completeButton.textContent =
            "✓ Level Completed";

    }

    else if (allComplete) {

        completeButton.disabled =
            false;

        completeButton.textContent =
            "Complete Level →";

    }

    else {

        completeButton.disabled =
            true;

        completeButton.textContent =
            "Complete all missions first";

    }

}


/* ==========================================
   TOGGLE MISSION
========================================== */

function toggleMission(
    levelId,
    missionId
) {

    const level =
        game.levels.find(
            item =>
                item.id === levelId
        );


    if (!level) {
        return;
    }


    const mission =
        level.missions.find(
            item =>
                item.id === missionId
        );


    if (!mission) {
        return;
    }


    if (!mission.completed) {

        mission.completed =
            true;


        game.xp +=
            Number(
                mission.xp
            );


        showXP(
            mission.xp
        );

    }

    else {

        mission.completed =
            false;


        game.xp =
            Math.max(

                0,

                game.xp -
                Number(
                    mission.xp
                )

            );

    }


    saveGame(
        game
    );


    updatePlayerUI();

    renderMap();

    renderMissions(
        level
    );

    renderAchievements();

}


/* ==========================================
   ADD MISSION TO EXISTING LEVEL
========================================== */

document.getElementById(
    "addMissionButton"
).addEventListener(
    "click",
    function () {

        if (!selectedLevelId) {
            return;
        }


        const title =
            prompt(
                "Enter mission name:"
            );


        if (!title ||
            !title.trim()) {

            return;

        }


        const xp =
            prompt(
                "How much XP?",
                "50"
            );


        const xpValue =
            Number(
                xp
            ) || 50;


        const level =
            game.levels.find(
                item =>
                    item.id ===
                    selectedLevelId
            );


        level.missions.push({

            id:
                "mission-" +
                Date.now(),

            title:
                title.trim(),

            xp:
                xpValue,

            completed:
                false

        });


        saveGame(
            game
        );


        renderMissions(
            level
        );

        renderMap();

    }
);


/* ==========================================
   EDIT MISSION
========================================== */

function editMission(
    levelId,
    missionId
) {

    const level =
        game.levels.find(
            item =>
                item.id === levelId
        );


    const mission =
        level.missions.find(
            item =>
                item.id === missionId
        );


    const newTitle =
        prompt(
            "Edit mission:",
            mission.title
        );


    if (!newTitle ||
        !newTitle.trim()) {

        return;

    }


    const newXP =
        prompt(
            "Edit XP:",
            mission.xp
        );


    mission.title =
        newTitle.trim();


    mission.xp =
        Number(
            newXP
        ) || mission.xp;


    saveGame(
        game
    );


    renderMissions(
        level
    );

    renderMap();

}


/* ==========================================
   DELETE MISSION
========================================== */

function deleteMission(
    levelId,
    missionId
) {

    const level =
        game.levels.find(
            item =>
                item.id === levelId
        );


    const mission =
        level.missions.find(
            item =>
                item.id === missionId
        );


    const confirmDelete =
        confirm(

            `Delete "${mission.title}"?`

        );


    if (!confirmDelete) {
        return;
    }


    if (mission.completed) {

        game.xp =
            Math.max(

                0,

                game.xp -
                Number(
                    mission.xp
                )

            );

    }


    level.missions =
        level.missions.filter(
            item =>
                item.id !==
                missionId
        );


    saveGame(
        game
    );


    updatePlayerUI();

    renderMissions(
        level
    );

    renderMap();

    renderAchievements();

}


/* ==========================================
   COMPLETE LEVEL
========================================== */

document.getElementById(
    "completeLevelButton"
).addEventListener(
    "click",
    function () {

        const level =
            game.levels.find(
                item =>
                    item.id ===
                    selectedLevelId
            );


        if (!level) {
            return;
        }


        const allComplete =
            level.missions.length > 0 &&
            level.missions.every(
                mission =>
                    mission.completed
            );


        if (!allComplete) {

            showToast(
                "Complete every mission first."
            );

            return;
        }


        if (level.completed) {
            return;
        }


        level.completed =
            true;


        const levelXP =
            level.missions.reduce(

                (
                    total,
                    mission
                ) =>

                    total +
                    Number(
                        mission.xp
                    ),

                0

            );


        game.xp +=
            levelXP;


        saveGame(
            game
        );


        document.getElementById(
            "levelModal"
        ).classList.remove(
            "show"
        );


        updatePlayerUI();

        renderMap();

        renderAchievements();


        showCelebration(
            level,
            levelXP
        );

    }
);


/* ==========================================
   CREATE LEVEL
========================================== */

document.getElementById(
    "addLevelButton"
).addEventListener(
    "click",
    function () {

        openCreateForm();

    }
);


/* ==========================================
   OPEN CREATE FORM
========================================== */

function openCreateForm() {

    editingLevelId =
        null;


    document.getElementById(
        "formTitle"
    ).textContent =
        "New Level";


    document.getElementById(
        "saveLevelButton"
    ).innerHTML =
        "Create Level <span>→</span>";


    document.getElementById(
        "levelNameInput"
    ).value = "";


    document.getElementById(
        "levelDescriptionInput"
    ).value = "";


    selectedIcon =
        "🌱";


    selectedEffect =
        "confetti";


    document
        .querySelectorAll(
            ".emoji-options button"
        )
        .forEach(
            button =>
                button.classList.remove(
                    "selected"
                )
        );


    document
        .querySelector(
            '[data-icon="🌱"]'
        )
        .classList.add(
            "selected"
        );


    document
        .querySelectorAll(
            ".effect-option"
        )
        .forEach(
            button =>
                button.classList.remove(
                    "selected"
                )
        );


    document
        .querySelector(
            '[data-effect="confetti"]'
        )
        .classList.add(
            "selected"
        );


    renderMissionBuilder(
        []
    );


    document.getElementById(
        "createModal"
    ).classList.add(
        "show"
    );

}


/* ==========================================
   EDIT LEVEL
========================================== */

document.getElementById(
    "editLevelButton"
).addEventListener(
    "click",
    function () {

        const level =
            game.levels.find(
                item =>
                    item.id ===
                    selectedLevelId
            );


        if (!level) {
            return;
        }


        editingLevelId =
            level.id;


        document.getElementById(
            "formTitle"
        ).textContent =
            "Edit Level";


        document.getElementById(
            "saveLevelButton"
        ).innerHTML =
            "Save Changes <span>✓</span>";


        document.getElementById(
            "levelNameInput"
        ).value =
            level.title;


        document.getElementById(
            "levelDescriptionInput"
        ).value =
            level.description;


        selectedIcon =
            level.icon;


        selectedEffect =
            level.effect ||
            "confetti";


        document
            .querySelectorAll(
                ".emoji-options button"
            )
            .forEach(
                button => {

                    button.classList.toggle(

                        "selected",

                        button.dataset.icon ===
                        selectedIcon

                    );

                }
            );


        document
            .querySelectorAll(
                ".effect-option"
            )
            .forEach(
                button => {

                    button.classList.toggle(

                        "selected",

                        button.dataset.effect ===
                        selectedEffect

                    );

                }
            );


        renderMissionBuilder(
            level.missions
        );


        document.getElementById(
            "levelModal"
        ).classList.remove(
            "show"
        );


        document.getElementById(
            "createModal"
        ).classList.add(
            "show"
        );

    }
);


/* ==========================================
   MISSION BUILDER
========================================== */

function renderMissionBuilder(
    missions
) {

    const builder =
        document.getElementById(
            "missionBuilder"
        );


    builder.innerHTML = "";


    if (
        !missions ||
        missions.length === 0
    ) {

        addBuilderMission();

        return;
    }


    missions.forEach(
        mission => {

            addBuilderMission(
                mission.title,
                mission.xp
            );

        }
    );

}


/* ==========================================
   ADD BUILDER MISSION
========================================== */

function addBuilderMission(
    title = "",
    xp = 50
) {

    const builder =
        document.getElementById(
            "missionBuilder"
        );


    const row =
        document.createElement(
            "div"
        );


    row.className =
        "builder-mission";


    row.innerHTML = `

        <input
            type="text"
            class="builder-title"
            placeholder="Mission name"
            value="${escapeAttribute(
                title
            )}"
        >


        <input
            type="number"
            class="mission-xp-input"
            min="1"
            value="${xp}"
        >


        <button
            type="button"
            class="builder-remove">

            ×

        </button>

    `;


    row
        .querySelector(
            ".builder-remove"
        )
        .addEventListener(
            "click",
            function () {

                row.remove();

            }
        );


    builder.appendChild(
        row
    );

}


/* ==========================================
   BUILDER ADD BUTTON
========================================== */

document.getElementById(
    "builderAddMission"
).addEventListener(
    "click",
    function () {

        addBuilderMission();

    }
);


/* ==========================================
   ICON SELECTOR
========================================== */

document
    .querySelectorAll(
        ".emoji-options button"
    )
    .forEach(
        button => {

            button.addEventListener(
                "click",
                function () {

                    selectedIcon =
                        this.dataset.icon;


                    document
                        .querySelectorAll(
                            ".emoji-options button"
                        )
                        .forEach(
                            item =>
                                item.classList.remove(
                                    "selected"
                                )
                        );


                    this.classList.add(
                        "selected"
                    );

                }
            );

        }
    );


/* ==========================================
   EFFECT SELECTOR
========================================== */

document
    .querySelectorAll(
        ".effect-option"
    )
    .forEach(
        button => {

            button.addEventListener(
                "click",
                function () {

                    selectedEffect =
                        this.dataset.effect;


                    document
                        .querySelectorAll(
                            ".effect-option"
                        )
                        .forEach(
                            item =>
                                item.classList.remove(
                                    "selected"
                                )
                        );


                    this.classList.add(
                        "selected"
                    );

                }
            );

        }
    );


/* ==========================================
   SAVE LEVEL
========================================== */

document.getElementById(
    "saveLevelButton"
).addEventListener(
    "click",
    function () {

        const name =
            document.getElementById(
                "levelNameInput"
            ).value.trim();


        const description =
            document.getElementById(
                "levelDescriptionInput"
            ).value.trim();


        if (!name) {

            showToast(
                "Please enter a level name."
            );

            return;
        }


        const rows =
            document.querySelectorAll(
                ".builder-mission"
            );


        const missions = [];


        rows.forEach(
            row => {

                const title =
                    row
                        .querySelector(
                            ".builder-title"
                        )
                        .value
                        .trim();


                const xp =
                    Number(
                        row
                            .querySelector(
                                ".mission-xp-input"
                            )
                            .value
                    );


                if (title) {

                    missions.push({

                        id:
                            "mission-" +
                            Date.now() +
                            Math.random(),

                        title:
                            title,

                        xp:
                            xp > 0
                                ? xp
                                : 50,

                        completed:
                            false

                    });

                }

            }
        );


        if (
            missions.length === 0
        ) {

            showToast(
                "Add at least one mission."
            );

            return;
        }


        /* =============================
           EDIT EXISTING LEVEL
        ============================= */

        if (editingLevelId) {

            const level =
                game.levels.find(
                    item =>
                        item.id ===
                        editingLevelId
                );


            level.title =
                name;


            level.description =
                description ||
                "A new chapter in your journey.";


            level.icon =
                selectedIcon;


            level.effect =
                selectedEffect;


            /*
                Preserve completed
                status when editing.
            */

            const oldMissions =
                level.missions;


            missions.forEach(
                newMission => {

                    const old =
                        oldMissions.find(
                            oldMission =>
                                oldMission.title ===
                                newMission.title
                        );


                    if (old) {

                        newMission.id =
                            old.id;

                        newMission.completed =
                            old.completed;

                    }

                }
            );


            level.missions =
                missions;


            saveGame(
                game
            );


            closeCreateModal();

            updatePlayerUI();

            renderMap();

            renderAchievements();


            if (
                selectedLevelId
            ) {

                const updated =
                    game.levels.find(
                        item =>
                            item.id ===
                            selectedLevelId
                    );


                if (updated) {

                    document.getElementById(
                        "modalLevelIcon"
                    ).textContent =
                        updated.icon;

                    document.getElementById(
                        "modalLevelTitle"
                    ).textContent =
                        updated.title;

                    document.getElementById(
                        "modalLevelDescription"
                    ).textContent =
                        updated.description;

                    renderMissions(
                        updated
                    );

                }

            }


            showToast(
                "✓ Level updated"
            );


            return;
        }


        /* =============================
           CREATE NEW LEVEL
        ============================= */

        const nextNumber =
            game.levels.length + 1;


        const newLevel = {

            id:
                "level-" +
                Date.now(),

            number:
                nextNumber,

            title:
                name,

            description:
                description ||
                "A new chapter in your journey.",

            icon:
                selectedIcon,

            effect:
                selectedEffect,

            completed:
                false,

            missions:
                missions

        };


        game.levels.push(
            newLevel
        );


        saveGame(
            game
        );


        closeCreateModal();

        updatePlayerUI();

        renderMap();

        renderAchievements();


        showToast(
            "✓ New level created"
        );

    }
);


/* ==========================================
   DELETE LEVEL
========================================== */

document.getElementById(
    "deleteLevelButton"
).addEventListener(
    "click",
    function () {

        if (!selectedLevelId) {
            return;
        }


        levelToDelete =
            selectedLevelId;


        document.getElementById(
            "levelModal"
        ).classList.remove(
            "show"
        );


        document.getElementById(
            "deleteModal"
        ).classList.add(
            "show"
        );

    }
);


/* ==========================================
   CONFIRM DELETE
========================================== */

document.getElementById(
    "confirmDelete"
).addEventListener(
    "click",
    function () {

        if (!levelToDelete) {
            return;
        }


        const level =
            game.levels.find(
                item =>
                    item.id ===
                    levelToDelete
            );


        if (level) {

            /*
                Remove completed
                mission XP.
            */

            level.missions.forEach(
                mission => {

                    if (
                        mission.completed
                    ) {

                        game.xp =
                            Math.max(

                                0,

                                game.xp -
                                Number(
                                    mission.xp
                                )

                            );

                    }

                }
            );

        }


        game.levels =
            game.levels.filter(
                level =>
                    level.id !==
                    levelToDelete
            );


        /*
            Re-number levels.
        */

        game.levels.forEach(
            (
                level,
                index
            ) => {

                level.number =
                    index + 1;

            }
        );


        saveGame(
            game
        );


        levelToDelete =
            null;


        document.getElementById(
            "deleteModal"
        ).classList.remove(
            "show"
        );


        updatePlayerUI();

        renderMap();

        renderAchievements();


        showToast(
            "🗑️ Level deleted"
        );

    }
);


/* ==========================================
   CANCEL DELETE
========================================== */

document.getElementById(
    "cancelDelete"
).addEventListener(
    "click",
    function () {

        levelToDelete =
            null;


        document.getElementById(
            "deleteModal"
        ).classList.remove(
            "show"
        );

    }
);


/* ==========================================
   CLOSE LEVEL
========================================== */

document.getElementById(
    "levelClose"
).addEventListener(
    "click",
    function () {

        document.getElementById(
            "levelModal"
        ).classList.remove(
            "show"
        );

    }
);


/* ==========================================
   CLOSE CREATE
========================================== */

document.getElementById(
    "createClose"
).addEventListener(
    "click",
    function () {

        closeCreateModal();

    }
);


function closeCreateModal() {

    document.getElementById(
        "createModal"
    ).classList.remove(
        "show"
    );

}


/* ==========================================
   OUTSIDE CLICK
========================================== */

document.getElementById(
    "levelModal"
).addEventListener(
    "click",
    function (event) {

        if (
            event.target ===
            this
        ) {

            this.classList.remove(
                "show"
            );

        }

    }
);


document.getElementById(
    "createModal"
).addEventListener(
    "click",
    function (event) {

        if (
            event.target ===
            this
        ) {

            this.classList.remove(
                "show"
            );

        }

    }
);


document.getElementById(
    "deleteModal"
).addEventListener(
    "click",
    function (event) {

        if (
            event.target ===
            this
        ) {

            this.classList.remove(
                "show"
            );

        }

    }
);


/* ==========================================
   CELEBRATION
========================================== */

function showCelebration(
    level,
    xp
) {

    const celebration =
        document.getElementById(
            "celebration"
        );


    document.getElementById(
        "celebrationTitle"
    ).textContent =

        level.title +
        " Complete!";


    document.querySelector(
        ".celebration-xp"
    ).textContent =

        "+" +
        xp +
        " XP";


    celebration.classList.add(
        "show"
    );


    clearEffects();


    switch (
        level.effect
    ) {

        case "hearts":

            createHearts();

            break;


        case "explosion":

            createExplosion();

            break;


        case "stars":

            createStars();

            break;


        default:

            createConfetti();

            break;

    }

}


/* ==========================================
   CLOSE CELEBRATION
========================================== */

document.getElementById(
    "celebrationClose"
).addEventListener(
    "click",
    function () {

        document.getElementById(
            "celebration"
        ).classList.remove(
            "show"
        );


        clearEffects();

    }
);


/* ==========================================
   CLEAR EFFECTS
========================================== */

function clearEffects() {

    document.getElementById(
        "heartContainer"
    ).innerHTML = "";


    document.getElementById(
        "confettiContainer"
    ).innerHTML = "";

}


/* ==========================================
   HEARTS
========================================== */

function createHearts() {

    const container =
        document.getElementById(
            "heartContainer"
        );


    const hearts = [
        "❤️",
        "💚",
        "💛",
        "💗",
        "🤍"
    ];


    for (
        let i = 0;
        i < 45;
        i++
    ) {

        const heart =
            document.createElement(
                "span"
            );


        heart.textContent =
            hearts[
                Math.floor(
                    Math.random() *
                    hearts.length
                )
            ];


        heart.style.left =
            Math.random() *
            100 +
            "%";


        heart.style.animationDelay =
            Math.random() *
            2 +
            "s";


        container.appendChild(
            heart
        );

    }

}


/* ==========================================
   CONFETTI
========================================== */

function createConfetti() {

    const container =
        document.getElementById(
            "confettiContainer"
        );


    for (
        let i = 0;
        i < 100;
        i++
    ) {

        const piece =
            document.createElement(
                "span"
            );


        piece.style.left =
            Math.random() *
            100 +
            "%";


        piece.style.animationDelay =
            Math.random() *
            2 +
            "s";


        piece.style.background =
            randomColor();


        container.appendChild(
            piece
        );

    }

}


/* ==========================================
   EXPLOSION
========================================== */

function createExplosion() {

    const container =
        document.getElementById(
            "confettiContainer"
        );


    const symbols = [
        "💥",
        "⚡",
        "🔥",
        "✨",
        "⭐"
    ];


    for (
        let i = 0;
        i < 35;
        i++
    ) {

        const particle =
            document.createElement(
                "span"
            );


        particle.textContent =
            symbols[
                Math.floor(
                    Math.random() *
                    symbols.length
                )
            ];


        particle.style.left =
            (
                50 +
                (
                    Math.random() *
                    50 -
                    25
                )
            ) +
            "%";


        particle.style.top =
            (
                50 +
                (
                    Math.random() *
                    40 -
                    20
                )
            ) +
            "%";


        particle.style.fontSize =
            (
                15 +
                Math.random() *
                25
            ) +
            "px";


        particle.style.position =
            "absolute";


        particle.style.animation =
            "explosionParticle 1.5s ease forwards";


        container.appendChild(
            particle
        );

    }

}


/* ==========================================
   STARS
========================================== */

function createStars() {

    const container =
        document.getElementById(
            "confettiContainer"
        );


    for (
        let i = 0;
        i < 50;
        i++
    ) {

        const star =
            document.createElement(
                "span"
            );


        star.textContent =
            "✦";


        star.style.left =
            Math.random() *
            100 +
            "%";


        star.style.top =
            Math.random() *
            100 +
            "%";


        star.style.color =
            "#e7d48d";


        star.style.fontSize =
            (
                12 +
                Math.random() *
                25
            ) +
            "px";


        star.style.position =
            "absolute";


        star.style.animation =
            "starPop 1.8s ease forwards";


        container.appendChild(
            star
        );

    }

}


/* ==========================================
   RANDOM COLOR
========================================== */

function randomColor() {

    const colors = [

        "#e5d28f",
        "#9eb49a",
        "#d5a4a4",
        "#b9c7dd",
        "#ffffff"

    ];


    return colors[
        Math.floor(
            Math.random() *
            colors.length
        )
    ];

}


/* ==========================================
   XP FLOAT
========================================== */

function showXP(
    xp
) {

    const element =
        document.createElement(
            "div"
        );


    element.textContent =
        "+" +
        xp +
        " XP";


    element.className =
        "xp-floating";


    document.body.appendChild(
        element
    );


    setTimeout(
        () => {

            element.remove();

        },
        1200
    );

}


/* ==========================================
   ACHIEVEMENTS
========================================== */

function renderAchievements() {

    const container =
        document.getElementById(
            "achievementGrid"
        );


    container.innerHTML = "";


    const completedLevels =
        game.levels.filter(
            level =>
                level.completed
        ).length;


    let completedMissions = 0;


    game.levels.forEach(
        level => {

            level.missions.forEach(
                mission => {

                    if (
                        mission.completed
                    ) {

                        completedMissions++;

                    }

                }
            );

        }
    );


    const achievements = [

        {
            title:
                "First Step",

            description:
                "Complete your first mission.",

            icon:
                "🌱",

            unlocked:
                completedMissions >= 1
        },


        {
            title:
                "Level Up",

            description:
                "Complete your first level.",

            icon:
                "⚡",

            unlocked:
                completedLevels >= 1
        },


        {
            title:
                "On Fire",

            description:
                "Complete five missions.",

            icon:
                "🔥",

            unlocked:
                completedMissions >= 5
        },


        {
            title:
                "Champion",

            description:
                "Complete three levels.",

            icon:
                "🏆",

            unlocked:
                completedLevels >= 3
        }

    ];


    achievements.forEach(
        achievement => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "achievement " +
                (
                    achievement.unlocked
                        ? "unlocked"
                        : ""
                );


            card.innerHTML = `

                <div
                    class="achievement-icon">

                    ${
                        achievement.unlocked
                            ? achievement.icon
                            : "🔒"
                    }

                </div>


                <div>

                    <h4>
                        ${achievement.title}
                    </h4>

                    <p>
                        ${achievement.description}
                    </p>

                </div>

            `;


            container.appendChild(
                card
            );

        }
    );

}


/* ==========================================
   QUOTE
========================================== */

const quotes = [

    "Your life is made of small moments.",

    "One small step is still a step forward.",

    "You don't need to finish everything today.",

    "Build the life you want, one mission at a time.",

    "Progress is progress, even when it feels slow.",

    "Your future self is watching you build.",

    "Small actions become big stories."

];


function setDailyQuote() {

    const day =
        new Date()
            .getDate();


    document.getElementById(
        "dailyQuote"
    ).textContent =

        quotes[
            day %
            quotes.length
        ];

}


/* ==========================================
   TOAST
========================================== */

function showToast(
    text
) {

    const old =
        document.querySelector(
            ".echo-toast"
        );


    if (old) {
        old.remove();
    }


    const toast =
        document.createElement(
            "div"
        );


    toast.className =
        "echo-toast";


    toast.textContent =
        text;


    document.body.appendChild(
        toast
    );


    setTimeout(
        () => {

            toast.classList.add(
                "hide"
            );


            setTimeout(
                () => {

                    toast.remove();

                },
                300
            );

        },
        1800
    );

}


/* ==========================================
   HTML SAFETY
========================================== */

function escapeHTML(
    text
) {

    return String(
        text || ""
    )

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


function escapeAttribute(
    text
) {

    return escapeHTML(
        text
    );

}


/* ==========================================
   INITIALIZE
========================================== */

updatePlayerUI();

renderMap();

renderAchievements();

setDailyQuote();