/* ==========================================
   ECHO - PLACES
   Complete Places / Album System
========================================== */


/* ==========================================
   LOGIN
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
   USER PROFILE
========================================== */

const userNameElement =
    document.getElementById("userName");

const topUserInitialElement =
    document.getElementById("topUserInitial");

const profileInitialElement =
    document.getElementById("profileInitial");


if (userNameElement) {

    userNameElement.textContent =
        user.name;
}


const userInitial =
    user.name
        .charAt(0)
        .toUpperCase();


if (topUserInitialElement) {

    topUserInitialElement.textContent =
        userInitial;
}


if (profileInitialElement) {

    profileInitialElement.textContent =
        userInitial;
}


/* ==========================================
   VARIABLES
========================================== */

let selectedRating = 0;

let selectedPhotos = [];

let existingPhotos = [];

let favoriteOnly = false;

let editingPlaceId = null;

let selectedPlaceId = null;

let galleryPlace = null;

let galleryIndex = 0;


/* ==========================================
   CATEGORY NAMES
========================================== */

const categoryNames = {

    cafe: "☕ Café",

    restaurant: "🍽 Restaurant",

    tourist: "🌄 Tourist Place",

    temple: "🛕 Temple",

    shopping: "🛍 Shopping",

    college: "🎓 College",

    other: "📍 Other"
};


/* ==========================================
   STORAGE
========================================== */

function getAllPlaces() {

    return JSON.parse(
        localStorage.getItem(
            "echoPlaces"
        )
    ) || [];
}


function getPlaces() {

    const allPlaces =
        getAllPlaces();


    return allPlaces.filter(
        place =>
            place.userEmail ===
            user.email
    );
}


function savePlaces(places) {

    const allPlaces =
        getAllPlaces();


    const otherUsers =
        allPlaces.filter(
            place =>
                place.userEmail !==
                user.email
        );


    localStorage.setItem(

        "echoPlaces",

        JSON.stringify([
            ...otherUsers,
            ...places
        ])
    );
}


/* ==========================================
   TODAY
========================================== */

function getToday() {

    const date =
        new Date();


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            date.getDate()
        ).padStart(2, "0");


    return `${year}-${month}-${day}`;
}


/* ==========================================
   DATE FORMAT
========================================== */

function formatPlaceDate(date) {

    if (!date) {

        return "No date";
    }


    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}


/* ==========================================
   STAR CREATOR
========================================== */

function createStars(rating) {

    let stars = "";


    for (
        let i = 1;
        i <= 5;
        i++
    ) {

        stars +=
            i <= rating
                ? "★"
                : "☆";
    }


    return stars;
}


/* ==========================================
   OPEN ADD PLACE EDITOR
========================================== */

function openPlaceEditor(place = null) {

    const modal =
        document.getElementById(
            "placeModal"
        );


    if (!modal) {

        console.error(
            "placeModal not found."
        );

        return;
    }


    modal.classList.add(
        "show"
    );


    /*
        EDIT MODE
    */

    if (place) {

        editingPlaceId =
            place.id;


        const title =
            document.querySelector(
                ".editor-header h2"
            );


        if (title) {

            title.textContent =
                "Edit Place";
        }


        document.getElementById(
            "placeName"
        ).value =
            place.name || "";


        document.getElementById(
            "placeCategory"
        ).value =
            place.category || "other";


        document.getElementById(
            "placeLocation"
        ).value =
            place.location || "";


        document.getElementById(
            "placeDate"
        ).value =
            place.date || getToday();


        document.getElementById(
            "placeNote"
        ).value =
            place.note || "";


        document.getElementById(
            "placeFavorite"
        ).checked =
            Boolean(
                place.favorite
            );


        selectedRating =
            Number(
                place.rating || 0
            );


        /*
            Existing saved photos
        */

        existingPhotos =
            Array.isArray(place.photos)
                ? [...place.photos]
                : [];


        /*
            New photos selected
            during editing
        */

        selectedPhotos = [];


        updateRatingUI();

        renderPhotoPreview();

        return;
    }


    /*
        ADD MODE
    */

    editingPlaceId = null;

    resetEditor();


    const title =
        document.querySelector(
            ".editor-header h2"
        );


    if (title) {

        title.textContent =
            "Add Place";
    }


    modal.classList.add(
        "show"
    );
}


/* ==========================================
   RESET EDITOR
========================================== */

function resetEditor() {

    const name =
        document.getElementById(
            "placeName"
        );


    const category =
        document.getElementById(
            "placeCategory"
        );


    const location =
        document.getElementById(
            "placeLocation"
        );


    const date =
        document.getElementById(
            "placeDate"
        );


    const note =
        document.getElementById(
            "placeNote"
        );


    const favorite =
        document.getElementById(
            "placeFavorite"
        );


    const photos =
        document.getElementById(
            "placePhotos"
        );


    if (name) {
        name.value = "";
    }


    if (category) {

        category.value =
            "cafe";
    }


    if (location) {

        location.value = "";
    }


    if (date) {

        date.value =
            getToday();
    }


    if (note) {

        note.value = "";
    }


    if (favorite) {

        favorite.checked = false;
    }


    if (photos) {

        photos.value = "";
    }


    selectedRating = 0;

    selectedPhotos = [];

    existingPhotos = [];

    updateRatingUI();

    renderPhotoPreview();
}


/* ==========================================
   CLOSE EDITOR
========================================== */

function closePlaceEditor() {

    const modal =
        document.getElementById(
            "placeModal"
        );


    if (modal) {

        modal.classList.remove(
            "show"
        );
    }


    editingPlaceId = null;

    selectedPhotos = [];

    existingPhotos = [];
}


/* ==========================================
   ADD PLACE BUTTON
========================================== */

const addPlaceButton =
    document.getElementById(
        "addPlaceButton"
    );


if (addPlaceButton) {

    addPlaceButton.addEventListener(
        "click",
        function () {

            openPlaceEditor();

        }
    );
}


/* ==========================================
   EMPTY ADD BUTTON
========================================== */

const emptyAddButton =
    document.getElementById(
        "emptyAddButton"
    );


if (emptyAddButton) {

    emptyAddButton.addEventListener(
        "click",
        function () {

            openPlaceEditor();

        }
    );
}


/* ==========================================
   CLOSE BUTTON
========================================== */

const closePlaceButton =
    document.getElementById(
        "closePlaceButton"
    );


if (closePlaceButton) {

    closePlaceButton.addEventListener(
        "click",
        closePlaceEditor
    );
}


/* ==========================================
   CANCEL BUTTON
========================================== */

const cancelPlaceButton =
    document.getElementById(
        "cancelPlaceButton"
    );


if (cancelPlaceButton) {

    cancelPlaceButton.addEventListener(
        "click",
        closePlaceEditor
    );
}


/* ==========================================
   RATING
========================================== */

const ratingButtons =
    document.querySelectorAll(
        "#ratingSelector button"
    );


ratingButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            function () {

                selectedRating =
                    Number(
                        this.dataset.rating
                    );


                updateRatingUI();

            }
        );

    }
);


/* ==========================================
   UPDATE RATING UI
========================================== */

function updateRatingUI() {

    const buttons =
        document.querySelectorAll(
            "#ratingSelector button"
        );


    buttons.forEach(
        button => {

            const rating =
                Number(
                    button.dataset.rating
                );


            if (
                rating <=
                selectedRating
            ) {

                button.classList.add(
                    "active"
                );

            } else {

                button.classList.remove(
                    "active"
                );
            }

        }
    );
}


/* ==========================================
   PHOTO INPUT
========================================== */

const placePhotosInput =
    document.getElementById(
        "placePhotos"
    );


if (placePhotosInput) {

    placePhotosInput.addEventListener(
        "change",
        handlePhotoSelection
    );
}


/* ==========================================
   HANDLE MULTIPLE PHOTOS
========================================== */

function handlePhotoSelection(event) {

    const files =
        Array.from(
            event.target.files
        );


    files.forEach(
        file => {

            if (
                !file.type.startsWith(
                    "image/"
                )
            ) {

                return;
            }


            selectedPhotos.push(
                file
            );

        }
    );


    renderPhotoPreview();


    /*
        Allow selecting the same
        file again.
    */

    event.target.value = "";
}


/* ==========================================
   RENDER PHOTO PREVIEW
========================================== */

function renderPhotoPreview() {

    const container =
        document.getElementById(
            "photoPreviewGrid"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    /*
        EXISTING PHOTOS
    */

    existingPhotos.forEach(
        (photo, index) => {

            const wrapper =
                document.createElement(
                    "div"
                );


            wrapper.className =
                "preview-photo";


            wrapper.innerHTML = `

                <img
                    src="${photo}"
                    alt="Existing photo"
                >

                <button
                    type="button"
                    class="remove-photo"
                    data-existing-index="${index}"
                >
                    ×
                </button>

            `;


            const removeButton =
                wrapper.querySelector(
                    ".remove-photo"
                );


            removeButton.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    event.stopPropagation();


                    removeExistingPhoto(
                        index
                    );

                }
            );


            container.appendChild(
                wrapper
            );

        }
    );


    /*
        NEW PHOTOS
    */

    selectedPhotos.forEach(
        (file, index) => {

            const reader =
                new FileReader();


            reader.onload =
                function (event) {

                    const wrapper =
                        document.createElement(
                            "div"
                        );


                    wrapper.className =
                        "preview-photo";


                    wrapper.innerHTML = `

                        <img
                            src="${event.target.result}"
                            alt="New photo"
                        >

                        <button
                            type="button"
                            class="remove-photo"
                        >
                            ×
                        </button>

                    `;


                    const removeButton =
                        wrapper.querySelector(
                            ".remove-photo"
                        );


                    removeButton.addEventListener(
                        "click",
                        function (event) {

                            event.preventDefault();

                            event.stopPropagation();


                            removeSelectedPhoto(
                                index
                            );

                        }
                    );


                    container.appendChild(
                        wrapper
                    );

                };


            reader.readAsDataURL(
                file
            );

        }
    );
}


/* ==========================================
   REMOVE EXISTING PHOTO
========================================== */

function removeExistingPhoto(
    index
) {

    if (
        index < 0 ||
        index >= existingPhotos.length
    ) {

        return;
    }


    existingPhotos.splice(
        index,
        1
    );


    renderPhotoPreview();
}


/* ==========================================
   REMOVE NEW PHOTO
========================================== */

function removeSelectedPhoto(
    index
) {

    if (
        index < 0 ||
        index >= selectedPhotos.length
    ) {

        return;
    }


    selectedPhotos.splice(
        index,
        1
    );


    renderPhotoPreview();
}


/* ==========================================
   SAVE PLACE
   ADD + EDIT
========================================== */

function savePlace() {

    const name =
        document.getElementById(
            "placeName"
        ).value.trim();


    const category =
        document.getElementById(
            "placeCategory"
        ).value;


    const location =
        document.getElementById(
            "placeLocation"
        ).value.trim();


    const date =
        document.getElementById(
            "placeDate"
        ).value;


    const note =
        document.getElementById(
            "placeNote"
        ).value.trim();


    const favorite =
        document.getElementById(
            "placeFavorite"
        ).checked;


    /*
        VALIDATION
    */

    if (!name) {

        alert(
            "Please enter the place name."
        );

        return;
    }


    if (!location) {

        alert(
            "Please enter the location."
        );

        return;
    }


    if (!date) {

        alert(
            "Please select the visit date."
        );

        return;
    }


    /*
        When editing, existingPhotos
        count as valid photos.
    */

    if (
        existingPhotos.length === 0 &&
        selectedPhotos.length === 0
    ) {

        alert(
            "Please add at least one photo."
        );

        return;
    }


    /*
        Convert newly selected
        photos to Base64.
    */

    const photoPromises =
        selectedPhotos.map(
            file =>
                fileToBase64(file)
        );


    Promise.all(
        photoPromises
    )
    .then(
        newPhotoData => {

            const allPhotos = [

                ...existingPhotos,

                ...newPhotoData

            ];


            let places =
                getPlaces();


            /* =================================
               EDIT EXISTING PLACE
            ================================= */

            if (editingPlaceId) {

                let updated = false;


                places =
                    places.map(
                        place => {

                            if (
                                place.id ===
                                editingPlaceId
                            ) {

                                updated = true;


                                return {

                                    ...place,

                                    name:
                                        name,

                                    category:
                                        category,

                                    location:
                                        location,

                                    date:
                                        date,

                                    rating:
                                        selectedRating,

                                    note:
                                        note,

                                    favorite:
                                        favorite,

                                    photos:
                                        allPhotos,

                                    updatedAt:
                                        new Date()
                                            .toISOString()

                                };
                            }


                            return place;

                        }
                    );


                if (!updated) {

                    alert(
                        "The place could not be found."
                    );

                    return;
                }


                savePlaces(
                    places
                );


                closePlaceEditor();


                renderPlaces();


                showMessage(
                    "✓ Place updated"
                );


                return;
            }


            /* =================================
               CREATE NEW PLACE
            ================================= */

            const place = {

                id:
                    Date.now().toString(),

                userEmail:
                    user.email,

                name:
                    name,

                category:
                    category,

                location:
                    location,

                date:
                    date,

                rating:
                    selectedRating,

                note:
                    note,

                favorite:
                    favorite,

                photos:
                    allPhotos,

                createdAt:
                    new Date()
                        .toISOString()

            };


            places.unshift(
                place
            );


            savePlaces(
                places
            );


            closePlaceEditor();


            renderPlaces();


            showMessage(
                "✓ Place saved"
            );

        }
    )
    .catch(
        error => {

            console.error(
                "Photo saving error:",
                error
            );


            alert(
                "Unable to save photos."
            );

        }
    );
}


/* ==========================================
   FILE TO BASE64
========================================== */

function fileToBase64(file) {

    return new Promise(
        (
            resolve,
            reject
        ) => {

            const reader =
                new FileReader();


            reader.onload =
                function () {

                    resolve(
                        reader.result
                    );

                };


            reader.onerror =
                function () {

                    reject(
                        reader.error
                    );

                };


            reader.readAsDataURL(
                file
            );

        }
    );
}


/* ==========================================
   SAVE BUTTON
========================================== */

const savePlaceButton =
    document.getElementById(
        "savePlaceButton"
    );


if (savePlaceButton) {

    savePlaceButton.addEventListener(
        "click",
        savePlace
    );
}


/* ==========================================
   RENDER PLACES
========================================== */

function renderPlaces() {

    const grid =
        document.getElementById(
            "placesGrid"
        );


    const emptyState =
        document.getElementById(
            "emptyState"
        );


    if (!grid) {
        return;
    }


    const searchInput =
        document.getElementById(
            "searchInput"
        );


    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );


    const search =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const category =
        categoryFilter
            ? categoryFilter.value
            : "all";


    let places =
        getPlaces();


    /*
        SEARCH
    */

    places =
        places.filter(
            place => {

                const name =
                    String(
                        place.name || ""
                    )
                    .toLowerCase();


                const location =
                    String(
                        place.location || ""
                    )
                    .toLowerCase();


                const note =
                    String(
                        place.note || ""
                    )
                    .toLowerCase();


                return (

                    name.includes(
                        search
                    )

                    ||

                    location.includes(
                        search
                    )

                    ||

                    note.includes(
                        search
                    )

                );

            }
        );


    /*
        CATEGORY
    */

    if (
        category !== "all"
    ) {

        places =
            places.filter(
                place =>
                    place.category ===
                    category
            );
    }


    /*
        FAVORITES
    */

    if (favoriteOnly) {

        places =
            places.filter(
                place =>
                    place.favorite ===
                    true
            );
    }


    /*
        NEWEST FIRST
    */

    places.sort(
        (a, b) => {

            return (
                new Date(
                    b.date || 0
                ) -

                new Date(
                    a.date || 0
                )
            );

        }
    );


    grid.innerHTML = "";


    places.forEach(
        place => {

            grid.insertAdjacentHTML(
                "beforeend",
                createPlaceCard(
                    place
                )
            );

        }
    );


    const countElement =
        document.getElementById(
            "placeCount"
        );


    if (countElement) {

        countElement.textContent =

            `${places.length} ${
                places.length === 1
                    ? "place"
                    : "places"
            }`;
    }


    /*
        EMPTY STATE
    */

    if (emptyState) {

        if (
            places.length === 0
        ) {

            emptyState.style.display =
                "block";

        } else {

            emptyState.style.display =
                "none";
        }
    }
}


/* ==========================================
   CREATE PLACE CARD
========================================== */

function createPlaceCard(place) {

    const photos =
        Array.isArray(place.photos)
            ? place.photos
            : [];


    const photoCount =
        photos.length;


    let albumClass = "";


    if (
        photoCount === 1
    ) {

        albumClass =
            "single";

    } else if (
        photoCount === 3
    ) {

        albumClass =
            "three";

    } else if (
        photoCount >= 5
    ) {

        albumClass =
            "many";
    }


    /*
        Display maximum
        five photos on card.
    */

    const visiblePhotos =
        photos.slice(
            0,
            Math.min(
                photoCount,
                5
            )
        );


    const remaining =
        Math.max(
            0,
            photoCount -
            visiblePhotos.length
        );


    let albumHTML = "";


    visiblePhotos.forEach(
        (
            photo,
            index
        ) => {

            const showMore =
                index ===
                    visiblePhotos.length - 1
                &&
                remaining > 0;


            albumHTML += `

                <div
                    class="album-photo"
                    data-photo-index="${index}"
                >

                    <img
                        src="${photo}"
                        alt="${escapeHTML(
                            place.name || "Place"
                        )}"
                    >

                    ${
                        showMore
                            ? `
                                <div
                                    class="more-photos"
                                >
                                    +${remaining}
                                </div>
                              `
                            : ""
                    }

                </div>

            `;

        }
    );


    /*
        If there are no photos,
        show placeholder.
    */

    if (
        visiblePhotos.length === 0
    ) {

        albumHTML = `

            <div
                class="album-photo"
                style="
                    grid-column: 1 / -1;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    color:#899489;
                "
            >
                📍
            </div>

        `;
    }


    /*
        RATING
    */

    const stars =
        createStars(
            Number(
                place.rating || 0
            )
        );


    /*
        DATE
    */

    const formattedDate =
        formatPlaceDate(
            place.date
        );


    return `

        <article
            class="place-card"
            data-place-id="${place.id}"
        >

            <div
                class="
                    album-grid
                    ${albumClass}
                "
                data-album-id="${place.id}"
            >

                <div
                    class="place-category"
                >
                    ${
                        categoryNames[
                            place.category
                        ] || "📍 Other"
                    }
                </div>


                <button
                    type="button"
                    class="place-favorite"
                    data-favorite-id="${place.id}"
                >
                    ${
                        place.favorite
                            ? "⭐"
                            : "☆"
                    }
                </button>


                ${albumHTML}

            </div>


            <div class="place-body">

                <h3>
                    ${escapeHTML(
                        place.name || ""
                    )}
                </h3>


                <div class="place-location">
                    📍 ${escapeHTML(
                        place.location || ""
                    )}
                </div>


                <div class="place-rating">
                    ${stars}
                </div>


                ${
                    place.note
                        ? `
                            <div
                                class="place-note"
                            >
                                ${escapeHTML(
                                    place.note
                                )}
                            </div>
                          `
                        : ""
                }


                <div class="place-footer">

                    <span class="place-date">
                        📅 ${formattedDate}
                    </span>


                    <button
                        type="button"
                        class="place-delete"
                        data-delete-id="${place.id}"
                    >
                        🗑️
                    </button>

                </div>

            </div>

        </article>

    `;
}


/* ==========================================
   CARD EVENT HANDLING
========================================== */

document.addEventListener(
    "click",
    function (event) {

        /*
            PHOTO
        */

        const photo =
            event.target.closest(
                ".album-photo"
            );


        if (photo) {

            const album =
                photo.closest(
                    ".album-grid"
                );


            if (album) {

                const placeId =
                    album.dataset.albumId;


                const photoIndex =
                    Number(
                        photo.dataset.photoIndex
                    );


                openGallery(
                    placeId,
                    photoIndex
                );


                return;
            }
        }


        /*
            FAVORITE
        */

        const favoriteButton =
            event.target.closest(
                "[data-favorite-id]"
            );


        if (favoriteButton) {

            event.stopPropagation();


            toggleFavorite(
                favoriteButton.dataset.favoriteId
            );


            return;
        }


        /*
            DELETE
        */

        const deleteButton =
            event.target.closest(
                "[data-delete-id]"
            );


        if (deleteButton) {

            event.stopPropagation();


            deletePlace(
                deleteButton.dataset.deleteId
            );


            return;
        }


        /*
            PLACE CARD
            opens details
        */

        const card =
            event.target.closest(
                ".place-card"
            );


        if (card) {

            const placeId =
                card.dataset.placeId;


            openPlaceDetails(
                placeId
            );

        }

    }
);


/* ==========================================
   FAVORITE
========================================== */

function toggleFavorite(id) {

    let places =
        getPlaces();


    places =
        places.map(
            place => {

                if (
                    place.id === id
                ) {

                    return {

                        ...place,

                        favorite:
                            !place.favorite

                    };
                }


                return place;

            }
        );


    savePlaces(
        places
    );


    renderPlaces();


    showMessage(
        "✓ Favorite updated"
    );
}


/* ==========================================
   DELETE PLACE
========================================== */

function deletePlace(id) {

    const place =
        getPlaces().find(
            item =>
                item.id === id
        );


    if (!place) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${place.name}" and all its photos?`
        );


    if (!confirmed) {
        return;
    }


    let places =
        getPlaces();


    places =
        places.filter(
            item =>
                item.id !== id
        );


    savePlaces(
        places
    );


    renderPlaces();


    showMessage(
        "✓ Place deleted"
    );
}


/* ==========================================
   PLACE DETAILS
========================================== */

function openPlaceDetails(id) {

    const place =
        getPlaces().find(
            item =>
                item.id === id
        );


    if (!place) {

        console.error(
            "Place not found:",
            id
        );

        return;
    }


    selectedPlaceId =
        id;


    const detailsModal =
        document.getElementById(
            "detailsModal"
        );


    if (!detailsModal) {

        /*
            If details modal isn't
            in HTML yet, open the
            editor instead.
        */

        openPlaceEditor(
            place
        );

        return;
    }


    const detailsName =
        document.getElementById(
            "detailsName"
        );


    const detailsLocation =
        document.getElementById(
            "detailsLocation"
        );


    const detailsCategory =
        document.getElementById(
            "detailsCategory"
        );


    const detailsRating =
        document.getElementById(
            "detailsRating"
        );


    const detailsDate =
        document.getElementById(
            "detailsDate"
        );


    const detailsNote =
        document.getElementById(
            "detailsNote"
        );


    if (detailsName) {

        detailsName.textContent =
            place.name;
    }


    if (detailsLocation) {

        detailsLocation.textContent =
            "📍 " +
            place.location;
    }


    if (detailsCategory) {

        detailsCategory.textContent =
            categoryNames[
                place.category
            ] || "📍 Other";
    }


    if (detailsRating) {

        detailsRating.textContent =
            createStars(
                Number(
                    place.rating || 0
                )
            );
    }


    if (detailsDate) {

        detailsDate.textContent =
            formatPlaceDate(
                place.date
            );
    }


    if (detailsNote) {

        detailsNote.textContent =
            place.note ||
            "No note added yet.";
    }


    renderDetailsAlbum(
        place
    );


    detailsModal.classList.add(
        "show"
    );
}


/* ==========================================
   DETAILS ALBUM
========================================== */

function renderDetailsAlbum(
    place
) {

    const album =
        document.getElementById(
            "detailsAlbum"
        );


    if (!album) {
        return;
    }


    album.innerHTML = "";


    const photos =
        Array.isArray(place.photos)
            ? place.photos
            : [];


    photos.forEach(
        (
            photo,
            index
        ) => {

            const wrapper =
                document.createElement(
                    "div"
                );


            wrapper.className =
                "details-photo";


            const image =
                document.createElement(
                    "img"
                );


            image.src =
                photo;


            image.alt =
                place.name;


            wrapper.appendChild(
                image
            );


            wrapper.addEventListener(
                "click",
                function () {

                    closePlaceDetails();


                    openGallery(
                        place.id,
                        index
                    );

                }
            );


            album.appendChild(
                wrapper
            );

        }
    );
}


/* ==========================================
   CLOSE DETAILS
========================================== */

function closePlaceDetails() {

    const modal =
        document.getElementById(
            "detailsModal"
        );


    if (modal) {

        modal.classList.remove(
            "show"
        );
    }


    selectedPlaceId = null;
}


/* ==========================================
   DETAILS CLOSE BUTTON
========================================== */

const detailsClose =
    document.getElementById(
        "detailsClose"
    );


if (detailsClose) {

    detailsClose.addEventListener(
        "click",
        closePlaceDetails
    );
}


/* ==========================================
   EDIT PLACE BUTTON
========================================== */

const editPlaceButton =
    document.getElementById(
        "editPlaceButton"
    );


if (editPlaceButton) {

    editPlaceButton.addEventListener(
        "click",
        function () {

            if (!selectedPlaceId) {
                return;
            }


            const place =
                getPlaces().find(
                    item =>
                        item.id ===
                        selectedPlaceId
                );


            if (!place) {
                return;
            }


            closePlaceDetails();


            openPlaceEditor(
                place
            );

        }
    );
}


/* ==========================================
   DOWNLOAD ALL PHOTOS
========================================== */

const downloadPhotosButton =
    document.getElementById(
        "downloadPhotosButton"
    );


if (downloadPhotosButton) {

    downloadPhotosButton.addEventListener(
        "click",
        function () {

            downloadAllPlacePhotos();

        }
    );
}


function downloadAllPlacePhotos() {

    if (!selectedPlaceId) {

        showMessage(
            "No place selected"
        );

        return;
    }


    const place =
        getPlaces().find(
            item =>
                item.id ===
                selectedPlaceId
        );


    if (!place) {
        return;
    }


    if (
        !place.photos ||
        place.photos.length === 0
    ) {

        showMessage(
            "No photos available"
        );

        return;
    }


    place.photos.forEach(
        (
            photo,
            index
        ) => {

            downloadPhoto(
                photo,
                `${cleanFileName(
                    place.name
                )}-${index + 1}`
            );

        }
    );


    showMessage(
        `✓ Downloading ${place.photos.length} photos`
    );
}


/* ==========================================
   DOWNLOAD SINGLE PHOTO
========================================== */

function downloadPhoto(
    photo,
    filename
) {

    const link =
        document.createElement(
            "a"
        );


    link.href =
        photo;


    link.download =
        `${filename}.jpg`;


    link.style.display =
        "none";


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );
}


/* ==========================================
   CLEAN FILE NAME
========================================== */

function cleanFileName(
    name
) {

    return String(
        name || "place"
    )

        .replace(
            /[^a-z0-9]/gi,
            "_"
        )

        .replace(
            /_+/g,
            "_"
        )

        .toLowerCase();
}


/* ==========================================
   GALLERY
========================================== */

function openGallery(
    placeId,
    index
) {

    const place =
        getPlaces().find(
            item =>
                item.id === placeId
        );


    if (!place) {
        return;
    }


    if (
        !place.photos ||
        place.photos.length === 0
    ) {

        return;
    }


    galleryPlace =
        place;


    galleryIndex =
        index;


    updateGallery();


    const galleryModal =
        document.getElementById(
            "galleryModal"
        );


    if (galleryModal) {

        galleryModal.classList.add(
            "show"
        );
    }
}


/* ==========================================
   UPDATE GALLERY
========================================== */

function updateGallery() {

    if (!galleryPlace) {
        return;
    }


    const photos =
        galleryPlace.photos;


    if (
        galleryIndex < 0
    ) {

        galleryIndex = 0;
    }


    if (
        galleryIndex >= photos.length
    ) {

        galleryIndex =
            photos.length - 1;
    }


    const galleryImage =
        document.getElementById(
            "galleryImage"
        );


    const galleryCaption =
        document.getElementById(
            "galleryCaption"
        );


    if (galleryImage) {

        galleryImage.src =
            photos[
                galleryIndex
            ];
    }


    if (galleryCaption) {

        galleryCaption.textContent =

            `${galleryPlace.name} • ${
                galleryIndex + 1
            } / ${
                photos.length
            }`;
    }
}


/* ==========================================
   NEXT PHOTO
========================================== */

const galleryNext =
    document.getElementById(
        "galleryNext"
    );


if (galleryNext) {

    galleryNext.addEventListener(
        "click",
        function () {

            if (!galleryPlace) {
                return;
            }


            const length =
                galleryPlace.photos.length;


            galleryIndex =
                (
                    galleryIndex + 1
                ) % length;


            updateGallery();

        }
    );
}


/* ==========================================
   PREVIOUS PHOTO
========================================== */

const galleryPrev =
    document.getElementById(
        "galleryPrev"
    );


if (galleryPrev) {

    galleryPrev.addEventListener(
        "click",
        function () {

            if (!galleryPlace) {
                return;
            }


            const length =
                galleryPlace.photos.length;


            galleryIndex =
                (
                    galleryIndex -
                    1 +
                    length
                ) % length;


            updateGallery();

        }
    );
}


/* ==========================================
   CLOSE GALLERY
========================================== */

const galleryClose =
    document.getElementById(
        "galleryClose"
    );


if (galleryClose) {

    galleryClose.addEventListener(
        "click",
        closeGallery
    );
}


function closeGallery() {

    const galleryModal =
        document.getElementById(
            "galleryModal"
        );


    if (galleryModal) {

        galleryModal.classList.remove(
            "show"
        );
    }


    galleryPlace = null;

    galleryIndex = 0;
}


/* ==========================================
   KEYBOARD GALLERY
========================================== */

document.addEventListener(
    "keydown",
    function (event) {

        const galleryModal =
            document.getElementById(
                "galleryModal"
            );


        if (
            !galleryModal ||
            !galleryModal.classList.contains(
                "show"
            )
        ) {

            return;
        }


        if (
            event.key === "ArrowRight"
        ) {

            if (galleryNext) {

                galleryNext.click();
            }
        }


        if (
            event.key === "ArrowLeft"
        ) {

            if (galleryPrev) {

                galleryPrev.click();
            }
        }


        if (
            event.key === "Escape"
        ) {

            closeGallery();
        }

    }
);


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
        renderPlaces
    );
}


/* ==========================================
   CATEGORY FILTER
========================================== */

const categoryFilter =
    document.getElementById(
        "categoryFilter"
    );


if (categoryFilter) {

    categoryFilter.addEventListener(
        "change",
        renderPlaces
    );
}


/* ==========================================
   FAVORITE FILTER
========================================== */

const favoriteFilter =
    document.getElementById(
        "favoriteFilter"
    );


if (favoriteFilter) {

    favoriteFilter.addEventListener(
        "click",
        function () {

            favoriteOnly =
                !favoriteOnly;


            this.classList.toggle(
                "active"
            );


            renderPlaces();

        }
    );
}


/* ==========================================
   ESCAPE HTML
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


/* ==========================================
   TOAST MESSAGE
========================================== */

function showMessage(
    text
) {

    const oldMessage =
        document.querySelector(
            ".echo-toast"
        );


    if (oldMessage) {

        oldMessage.remove();
    }


    const message =
        document.createElement(
            "div"
        );


    message.className =
        "echo-toast";


    message.textContent =
        text;


    Object.assign(
        message.style,
        {

            position:
                "fixed",

            bottom:
                "25px",

            right:
                "25px",

            background:
                "#29372c",

            color:
                "white",

            padding:
                "12px 18px",

            borderRadius:
                "10px",

            fontSize:
                "12px",

            zIndex:
                "3000",

            boxShadow:
                "0 10px 30px rgba(0,0,0,0.15)",

            transition:
                "opacity 0.3s"

        }
    );


    document.body.appendChild(
        message
    );


    setTimeout(
        function () {

            message.style.opacity =
                "0";


            setTimeout(
                function () {

                    message.remove();

                },
                300
            );

        },
        1500
    );
}


/* ==========================================
   CLOSE MODALS WHEN CLICKING OUTSIDE
========================================== */

const placeModal =
    document.getElementById(
        "placeModal"
    );


if (placeModal) {

    placeModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                placeModal
            ) {

                closePlaceEditor();
            }

        }
    );
}


const detailsModal =
    document.getElementById(
        "detailsModal"
    );


if (detailsModal) {

    detailsModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                detailsModal
            ) {

                closePlaceDetails();
            }

        }
    );
}


const galleryModal =
    document.getElementById(
        "galleryModal"
    );


if (galleryModal) {

    galleryModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                galleryModal
            ) {

                closeGallery();
            }

        }
    );
}


/* ==========================================
   INITIAL LOAD
========================================== */

const placeDate =
    document.getElementById(
        "placeDate"
    );


if (placeDate) {

    placeDate.value =
        getToday();
}


renderPlaces();