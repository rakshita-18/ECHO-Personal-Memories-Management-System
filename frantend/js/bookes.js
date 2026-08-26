/* ==========================================
   ECHO - BOOKS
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

const userName =
    document.getElementById(
        "userName"
    );

const profileInitial =
    document.getElementById(
        "profileInitial"
    );

const topUserInitial =
    document.getElementById(
        "topUserInitial"
    );


const initial =
    user.name
        .charAt(0)
        .toUpperCase();


if (userName) {

    userName.textContent =
        user.name;
}


if (profileInitial) {

    profileInitial.textContent =
        initial;
}


if (topUserInitial) {

    topUserInitial.textContent =
        initial;
}


/* ==========================================
   VARIABLES
========================================== */

let selectedRating = 0;

let coverData = "";

let editingBookId = null;

let selectedBookId = null;

let favoriteOnly = false;


/* ==========================================
   STATUS NAMES
========================================== */

const statusNames = {

    reading:
        "📖 Currently Reading",

    finished:
        "✅ Finished",

    want:
        "📌 Want to Read",

    dropped:
        "⏸ Dropped"
};


/* ==========================================
   GENRE NAMES
========================================== */

const genreNames = {

    fiction:
        "Fiction",

    "self-help":
        "Self Help",

    biography:
        "Biography",

    romance:
        "Romance",

    fantasy:
        "Fantasy",

    business:
        "Business",

    technology:
        "Technology",

    other:
        "Other"
};


/* ==========================================
   STORAGE
========================================== */

function getAllBooks() {

    return JSON.parse(
        localStorage.getItem(
            "echoBooks"
        )
    ) || [];
}


function getBooks() {

    return getAllBooks().filter(
        book =>
            book.userEmail ===
            user.email
    );
}


function saveBooks(
    books
) {

    const allBooks =
        getAllBooks();


    const otherUsers =
        allBooks.filter(
            book =>
                book.userEmail !==
                user.email
        );


    localStorage.setItem(

        "echoBooks",

        JSON.stringify([
            ...otherUsers,
            ...books
        ])
    );
}


/* ==========================================
   DATE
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


function formatDate(
    date
) {

    if (!date) {

        return "—";
    }


    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* ==========================================
   STARS
========================================== */

function createStars(
    rating
) {

    let result = "";


    for (
        let i = 1;
        i <= 5;
        i++
    ) {

        result +=
            i <= rating
                ? "★"
                : "☆";
    }


    return result;
}


/* ==========================================
   ADD BOOK
========================================== */

function openBookEditor(
    book = null
) {

    const modal =
        document.getElementById(
            "bookModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.add(
        "show"
    );


    if (book) {

        editingBookId =
            book.id;


        document.querySelector(
            ".editor-header h2"
        ).textContent =
            "Edit Book";


        document.getElementById(
            "bookTitle"
        ).value =
            book.title || "";


        document.getElementById(
            "bookAuthor"
        ).value =
            book.author || "";


        document.getElementById(
            "bookStatus"
        ).value =
            book.status || "reading";


        document.getElementById(
            "bookGenre"
        ).value =
            book.genre || "other";


        document.getElementById(
            "startedDate"
        ).value =
            book.startedDate || "";


        document.getElementById(
            "finishedDate"
        ).value =
            book.finishedDate || "";


        document.getElementById(
            "bookNotes"
        ).value =
            book.notes || "";


        document.getElementById(
            "bookQuotes"
        ).value =
            book.quotes || "";


        document.getElementById(
            "bookFavorite"
        ).checked =
            Boolean(
                book.favorite
            );


        selectedRating =
            Number(
                book.rating || 0
            );


        coverData =
            book.cover || "";


        updateRatingUI();

        renderCoverPreview();


        return;
    }


    editingBookId = null;

    resetEditor();


    document.querySelector(
        ".editor-header h2"
    ).textContent =
        "Add Book";
}


/* ==========================================
   RESET
========================================== */

function resetEditor() {

    document.getElementById(
        "bookTitle"
    ).value = "";


    document.getElementById(
        "bookAuthor"
    ).value = "";


    document.getElementById(
        "bookStatus"
    ).value =
        "reading";


    document.getElementById(
        "bookGenre"
    ).value =
        "fiction";


    document.getElementById(
        "startedDate"
    ).value =
        getToday();


    document.getElementById(
        "finishedDate"
    ).value =
        "";


    document.getElementById(
        "bookNotes"
    ).value =
        "";


    document.getElementById(
        "bookQuotes"
    ).value =
        "";


    document.getElementById(
        "bookFavorite"
    ).checked =
        false;


    document.getElementById(
        "bookCover"
    ).value =
        "";


    selectedRating = 0;

    coverData = "";

    editingBookId = null;


    updateRatingUI();

    renderCoverPreview();
}


/* ==========================================
   CLOSE EDITOR
========================================== */

function closeBookEditor() {

    document.getElementById(
        "bookModal"
    ).classList.remove(
        "show"
    );


    editingBookId = null;

    coverData = "";
}


/* ==========================================
   BUTTONS
========================================== */

document.getElementById(
    "addBookButton"
).addEventListener(
    "click",
    function () {

        openBookEditor();

    }
);


document.getElementById(
    "emptyAddButton"
).addEventListener(
    "click",
    function () {

        openBookEditor();

    }
);


document.getElementById(
    "closeBookButton"
).addEventListener(
    "click",
    closeBookEditor
);


document.getElementById(
    "cancelBookButton"
).addEventListener(
    "click",
    closeBookEditor
);


/* ==========================================
   RATING
========================================== */

document
    .querySelectorAll(
        "#ratingSelector button"
    )
    .forEach(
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


function updateRatingUI() {

    document
        .querySelectorAll(
            "#ratingSelector button"
        )
        .forEach(
            button => {

                const rating =
                    Number(
                        button.dataset.rating
                    );


                button.classList.toggle(
                    "active",
                    rating <=
                    selectedRating
                );

            }
        );
}


/* ==========================================
   COVER
========================================== */

document.getElementById(
    "bookCover"
).addEventListener(
    "change",
    function () {

        const file =
            this.files[0];


        if (!file) {
            return;
        }


        if (
            !file.type.startsWith(
                "image/"
            )
        ) {

            alert(
                "Please select an image."
            );

            return;
        }


        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                coverData =
                    event.target.result;


                renderCoverPreview();

            };


        reader.readAsDataURL(
            file
        );

    }
);


/* ==========================================
   COVER PREVIEW
========================================== */

function renderCoverPreview() {

    const preview =
        document.getElementById(
            "coverPreview"
        );


    if (!preview) {
        return;
    }


    if (coverData) {

        preview.innerHTML = `

            <img
                src="${coverData}"
                alt="Book cover"
            >

        `;

    } else {

        preview.innerHTML =
            "📚";
    }
}


/* ==========================================
   SAVE BOOK
========================================== */

function saveBook() {

    const title =
        document.getElementById(
            "bookTitle"
        ).value.trim();


    const author =
        document.getElementById(
            "bookAuthor"
        ).value.trim();


    const status =
        document.getElementById(
            "bookStatus"
        ).value;


    const genre =
        document.getElementById(
            "bookGenre"
        ).value;


    const startedDate =
        document.getElementById(
            "startedDate"
        ).value;


    const finishedDate =
        document.getElementById(
            "finishedDate"
        ).value;


    const notes =
        document.getElementById(
            "bookNotes"
        ).value.trim();


    const quotes =
        document.getElementById(
            "bookQuotes"
        ).value.trim();


    const favorite =
        document.getElementById(
            "bookFavorite"
        ).checked;


    /* VALIDATION */

    if (!title) {

        alert(
            "Please enter the book title."
        );

        return;
    }


    if (!author) {

        alert(
            "Please enter the author."
        );

        return;
    }


    /*
        Finished book should
        have finished date.
    */

    if (
        status === "finished" &&
        !finishedDate
    ) {

        alert(
            "Please select the finished date."
        );

        return;
    }


    let books =
        getBooks();


    /* =================================
       EDIT
    ================================= */

    if (editingBookId) {

        let found = false;


        books =
            books.map(
                book => {

                    if (
                        book.id ===
                        editingBookId
                    ) {

                        found = true;


                        return {

                            ...book,

                            title,

                            author,

                            status,

                            genre,

                            rating:
                                selectedRating,

                            startedDate,

                            finishedDate,

                            notes,

                            quotes,

                            favorite,

                            cover:
                                coverData,

                            updatedAt:
                                new Date()
                                    .toISOString()

                        };

                    }


                    return book;

                }
            );


        if (!found) {

            alert(
                "Book not found."
            );

            return;
        }


        saveBooks(
            books
        );


        closeBookEditor();


        renderBooks();


        showMessage(
            "✓ Book updated"
        );


        return;
    }


    /* =================================
       ADD
    ================================= */

    const newBook = {

        id:
            Date.now().toString(),

        userEmail:
            user.email,

        title,

        author,

        status,

        genre,

        rating:
            selectedRating,

        startedDate,

        finishedDate,

        notes,

        quotes,

        favorite,

        cover:
            coverData,

        createdAt:
            new Date()
                .toISOString()

    };


    books.unshift(
        newBook
    );


    saveBooks(
        books
    );


    closeBookEditor();


    renderBooks();


    showMessage(
        "✓ Book saved"
    );
}


/* ==========================================
   SAVE BUTTON
========================================== */

document.getElementById(
    "saveBookButton"
).addEventListener(
    "click",
    saveBook
);


/* ==========================================
   RENDER BOOKS
========================================== */

function renderBooks() {

    const readingGrid =
        document.getElementById(
            "readingGrid"
        );

    const finishedGrid =
        document.getElementById(
            "finishedGrid"
        );

    const wantGrid =
        document.getElementById(
            "wantGrid"
        );

    const droppedGrid =
        document.getElementById(
            "droppedGrid"
        );


    readingGrid.innerHTML = "";

    finishedGrid.innerHTML = "";

    wantGrid.innerHTML = "";

    droppedGrid.innerHTML = "";


    const search =
        document.getElementById(
            "searchInput"
        ).value
        .trim()
        .toLowerCase();


    const status =
        document.getElementById(
            "statusFilter"
        ).value;


    const genre =
        document.getElementById(
            "genreFilter"
        ).value;


    let books =
        getBooks();


    /* SEARCH */

    books =
        books.filter(
            book => {

                const title =
                    String(
                        book.title || ""
                    ).toLowerCase();


                const author =
                    String(
                        book.author || ""
                    ).toLowerCase();


                const notes =
                    String(
                        book.notes || ""
                    ).toLowerCase();


                return (

                    title.includes(
                        search
                    )

                    ||

                    author.includes(
                        search
                    )

                    ||

                    notes.includes(
                        search
                    )

                );

            }
        );


    /* STATUS */

    if (
        status !== "all"
    ) {

        books =
            books.filter(
                book =>
                    book.status ===
                    status
            );
    }


    /* GENRE */

    if (
        genre !== "all"
    ) {

        books =
            books.filter(
                book =>
                    book.genre ===
                    genre
            );
    }


    /* FAVORITES */

    if (favoriteOnly) {

        books =
            books.filter(
                book =>
                    book.favorite ===
                    true
            );
    }


    /*
        Sort newest first.
    */

    books.sort(
        (a, b) =>
            new Date(
                b.createdAt || 0
            ) -
            new Date(
                a.createdAt || 0
            )
    );


    books.forEach(
        book => {

            const card =
                createBookCard(
                    book
                );


            if (
                book.status ===
                "reading"
            ) {

                readingGrid
                    .insertAdjacentHTML(
                        "beforeend",
                        card
                    );

            } else if (
                book.status ===
                "finished"
            ) {

                finishedGrid
                    .insertAdjacentHTML(
                        "beforeend",
                        card
                    );

            } else if (
                book.status ===
                "want"
            ) {

                wantGrid
                    .insertAdjacentHTML(
                        "beforeend",
                        card
                    );

            } else if (
                book.status ===
                "dropped"
            ) {

                droppedGrid
                    .insertAdjacentHTML(
                        "beforeend",
                        card
                    );
            }

        }
    );


    /*
        Section visibility
    */

    toggleSection(
        "readingSection",
        readingGrid
    );

    toggleSection(
        "finishedSection",
        finishedGrid
    );

    toggleSection(
        "wantSection",
        wantGrid
    );

    toggleSection(
        "droppedSection",
        droppedGrid
    );


    /*
        Count
    */

    document.getElementById(
        "bookCount"
    ).textContent =

        `${books.length} ${
            books.length === 1
                ? "book"
                : "books"
        }`;


    /*
        Empty state
    */

    const emptyState =
        document.getElementById(
            "emptyState"
        );


    if (
        books.length === 0
    ) {

        emptyState.style.display =
            "block";

    } else {

        emptyState.style.display =
            "none";
    }
}


/* ==========================================
   SECTION VISIBILITY
========================================== */

function toggleSection(
    sectionId,
    grid
) {

    const section =
        document.getElementById(
            sectionId
        );


    if (
        grid.children.length === 0
    ) {

        section.style.display =
            "none";

    } else {

        section.style.display =
            "block";
    }
}


/* ==========================================
   CREATE BOOK CARD
========================================== */

function createBookCard(
    book
) {

    const coverHTML =
        book.cover

            ? `

                <img
                    src="${book.cover}"
                    alt="${escapeHTML(
                        book.title
                    )}"
                >

              `

            : `

                <div
                    class="cover-placeholder"
                >
                    📚
                </div>

              `;


    return `

        <article
            class="book-card"
            data-book-id="${book.id}"
        >

            <div
                class="book-cover"
            >

                ${coverHTML}


                <div
                    class="book-status"
                >
                    ${
                        statusNames[
                            book.status
                        ]
                    }
                </div>


                <button
                    type="button"
                    class="book-favorite"
                    data-favorite-id="${book.id}"
                >
                    ${
                        book.favorite
                            ? "⭐"
                            : "☆"
                    }
                </button>

            </div>


            <div class="book-body">

                <h3>
                    ${escapeHTML(
                        book.title
                    )}
                </h3>


                <div class="book-author">
                    ${escapeHTML(
                        book.author
                    )}
                </div>


                <div class="book-rating">
                    ${createStars(
                        Number(
                            book.rating || 0
                        )
                    )}
                </div>


                <span class="book-genre">
                    ${
                        genreNames[
                            book.genre
                        ] || "Other"
                    }
                </span>


                <div class="book-footer">

                    <button
                        type="button"
                        class="delete-book"
                        data-delete-id="${book.id}"
                    >
                        🗑️
                    </button>

                </div>

            </div>

        </article>

    `;
}


/* ==========================================
   CARD EVENTS
========================================== */

document.addEventListener(
    "click",
    function (event) {

        /*
            Favorite
        */

        const favorite =
            event.target.closest(
                "[data-favorite-id]"
            );


        if (favorite) {

            event.stopPropagation();


            toggleFavorite(
                favorite.dataset.favoriteId
            );


            return;
        }


        /*
            Delete
        */

        const deleteButton =
            event.target.closest(
                "[data-delete-id]"
            );


        if (deleteButton) {

            event.stopPropagation();


            deleteBook(
                deleteButton.dataset.deleteId
            );


            return;
        }


        /*
            Book Card
        */

        const card =
            event.target.closest(
                ".book-card"
            );


        if (card) {

            openBookDetails(
                card.dataset.bookId
            );
        }

    }
);


/* ==========================================
   FAVORITE
========================================== */

function toggleFavorite(
    id
) {

    let books =
        getBooks();


    books =
        books.map(
            book => {

                if (
                    book.id === id
                ) {

                    return {

                        ...book,

                        favorite:
                            !book.favorite

                    };
                }


                return book;

            }
        );


    saveBooks(
        books
    );


    renderBooks();


    showMessage(
        "✓ Favorite updated"
    );
}


/* ==========================================
   DELETE
========================================== */

function deleteBook(
    id
) {

    const book =
        getBooks().find(
            item =>
                item.id === id
        );


    if (!book) {
        return;
    }


    const confirmed =
        confirm(
            `Delete "${book.title}"?`
        );


    if (!confirmed) {
        return;
    }


    let books =
        getBooks();


    books =
        books.filter(
            item =>
                item.id !== id
        );


    saveBooks(
        books
    );


    renderBooks();


    showMessage(
        "✓ Book deleted"
    );
}


/* ==========================================
   BOOK DETAILS
========================================== */

function openBookDetails(
    id
) {

    const book =
        getBooks().find(
            item =>
                item.id === id
        );


    if (!book) {
        return;
    }


    selectedBookId =
        id;


    const cover =
        document.getElementById(
            "detailsCover"
        );


    if (book.cover) {

        cover.src =
            book.cover;

    } else {

        cover.removeAttribute(
            "src"
        );
    }


    document.getElementById(
        "detailsTitle"
    ).textContent =
        book.title;


    document.getElementById(
        "detailsAuthor"
    ).textContent =
        book.author;


    document.getElementById(
        "detailsRating"
    ).textContent =
        createStars(
            Number(
                book.rating || 0
            )
        );


    document.getElementById(
        "detailsStatus"
    ).textContent =
        statusNames[
            book.status
        ];


    document.getElementById(
        "detailsGenre"
    ).textContent =
        genreNames[
            book.genre
        ] || "Other";


    document.getElementById(
        "detailsStarted"
    ).textContent =
        formatDate(
            book.startedDate
        );


    document.getElementById(
        "detailsFinished"
    ).textContent =
        formatDate(
            book.finishedDate
        );


    document.getElementById(
        "detailsNotes"
    ).textContent =
        book.notes ||
        "No thoughts added yet.";


    document.getElementById(
        "detailsQuotes"
    ).textContent =
        book.quotes ||
        "No favorite quotes added yet.";


    document.getElementById(
        "detailsModal"
    ).classList.add(
        "show"
    );
}


/* ==========================================
   CLOSE DETAILS
========================================== */

function closeBookDetails() {

    document.getElementById(
        "detailsModal"
    ).classList.remove(
        "show"
    );


    selectedBookId = null;
}


document.getElementById(
    "detailsClose"
).addEventListener(
    "click",
    closeBookDetails
);


/* ==========================================
   EDIT BOOK
========================================== */

document.getElementById(
    "editBookButton"
).addEventListener(
    "click",
    function () {

        if (!selectedBookId) {
            return;
        }


        const book =
            getBooks().find(
                item =>
                    item.id ===
                    selectedBookId
            );


        if (!book) {
            return;
        }


        closeBookDetails();


        openBookEditor(
            book
        );

    }
);


/* ==========================================
   DOWNLOAD COVER
========================================== */

document.getElementById(
    "downloadCoverButton"
).addEventListener(
    "click",
    function () {

        if (!selectedBookId) {
            return;
        }


        const book =
            getBooks().find(
                item =>
                    item.id ===
                    selectedBookId
            );


        if (!book) {
            return;
        }


        if (!book.cover) {

            showMessage(
                "No cover available"
            );

            return;
        }


        const link =
            document.createElement(
                "a"
            );


        link.href =
            book.cover;


        link.download =
            cleanFileName(
                book.title
            ) + ".jpg";


        document.body.appendChild(
            link
        );


        link.click();


        document.body.removeChild(
            link
        );


        showMessage(
            "✓ Cover downloaded"
        );

    }
);


/* ==========================================
   SEARCH
========================================== */

document.getElementById(
    "searchInput"
).addEventListener(
    "input",
    renderBooks
);


/* ==========================================
   STATUS FILTER
========================================== */

document.getElementById(
    "statusFilter"
).addEventListener(
    "change",
    renderBooks
);


/* ==========================================
   GENRE FILTER
========================================== */

document.getElementById(
    "genreFilter"
).addEventListener(
    "change",
    renderBooks
);


/* ==========================================
   FAVORITE FILTER
========================================== */

document.getElementById(
    "favoriteFilter"
).addEventListener(
    "click",
    function () {

        favoriteOnly =
            !favoriteOnly;


        this.classList.toggle(
            "active"
        );


        renderBooks();

    }
);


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
   CLEAN FILE NAME
========================================== */

function cleanFileName(
    name
) {

    return String(
        name || "book"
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
   TOAST
========================================== */

function showMessage(
    text
) {

    const old =
        document.querySelector(
            ".echo-toast"
        );


    if (old) {
        old.remove();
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
   CLOSE MODALS ON OUTSIDE CLICK
========================================== */

document.getElementById(
    "bookModal"
).addEventListener(
    "click",
    function (event) {

        if (
            event.target ===
            this
        ) {

            closeBookEditor();
        }

    }
);


document.getElementById(
    "detailsModal"
).addEventListener(
    "click",
    function (event) {

        if (
            event.target ===
            this
        ) {

            closeBookDetails();
        }

    }
);


/* ==========================================
   ESCAPE KEY
========================================== */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !==
            "Escape"
        ) {
            return;
        }


        closeBookEditor();

        closeBookDetails();

    }
);


/* ==========================================
   INITIAL LOAD
========================================== */

renderBooks();