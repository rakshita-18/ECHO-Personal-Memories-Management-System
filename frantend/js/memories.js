/* =========================================================
   ECHO - MEMORIES.JS
   PHOTOS + PHOTO ALBUMS + VIDEOS + VIDEO ALBUMS
   RECORDING + VOICE + REELS
   ========================================================= */


/* =========================================================
   LOGIN CHECK
   ========================================================= */

const loggedIn = localStorage.getItem("echoLoggedIn");

if (loggedIn !== "true") {
    window.location.href = "login.html";
}

const user = JSON.parse(
    localStorage.getItem("echoUser")
);

if (!user) {
    window.location.href = "login.html";
}


/* =========================================================
   BACKEND
   ========================================================= */

const API_BASE_URL = "http://localhost:8080";

const BACKEND_USER_ID = user.id || 1;

const DEFAULT_ALBUM = "My Memories";


/* =========================================================
   USER
   ========================================================= */

const userNameElement =
    document.getElementById("userName");

if (userNameElement) {
    userNameElement.textContent = user.name;
}


const topUserInitial =
    document.getElementById("topUserInitial");

if (topUserInitial) {
    topUserInitial.textContent =
        user.name.charAt(0).toUpperCase();
}


const profileInitial =
    document.getElementById("profileInitial");

if (profileInitial) {

    if (user.profileImage) {

        profileInitial.style.backgroundImage =
            user.profileImage;

        profileInitial.textContent = "";

    } else {

        profileInitial.textContent =
            user.name.charAt(0).toUpperCase();
    }
}


/* =========================================================
   VARIABLES
   ========================================================= */

let selectedType = "photo";

let currentFilter = "all";

let mediaRecorder = null;

let recordedChunks = [];

let recordedBlob = null;

let recordingStream = null;

let recordingStartTime = null;

let recordingTimerInterval = null;


/* PHOTO ALBUM */

let currentAlbum = null;

let currentAlbumIndex = 0;


/* VIDEO ALBUM */

let currentVideoAlbum = null;

let currentVideoIndex = 0;


/* =========================================================
   LOCAL MEMORIES
   ========================================================= */

function getLocalMemories() {

    const memories =
        JSON.parse(
            localStorage.getItem(
                "echoMemories"
            )
        ) || [];


    return memories.filter(
        memory =>
            memory.userEmail === user.email &&
            memory.type !== "photo" &&
            memory.type !== "video"
    );
}


function saveMemories(memories) {

    const allMemories =
        JSON.parse(
            localStorage.getItem(
                "echoMemories"
            )
        ) || [];


    const otherUsers =
        allMemories.filter(
            memory =>
                memory.userEmail !== user.email
        );


    const localOnly =
        memories.filter(
            memory =>
                memory.type !== "photo" &&
                memory.type !== "video"
        );


    localStorage.setItem(
        "echoMemories",
        JSON.stringify([
            ...otherUsers,
            ...localOnly
        ])
    );
}


/* =========================================================
   PHOTO FAVORITES
   ========================================================= */

function getPhotoFavorites() {

    return JSON.parse(
        localStorage.getItem(
            "echoPhotoFavorites"
        )
    ) || {};
}


function savePhotoFavorites(
    favorites
) {

    localStorage.setItem(
        "echoPhotoFavorites",
        JSON.stringify(
            favorites
        )
    );
}


/* =========================================================
   GET PHOTOS FROM BACKEND
   ========================================================= */

async function getBackendPhotos() {

    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/photos?userId=${BACKEND_USER_ID}`
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load photos"
            );
        }


        const photos =
            await response.json();


        const favorites =
            getPhotoFavorites();


        return photos.map(
            photo => {

                return {

                    id:
                        `photo-${photo.id}`,

                    backendId:
                        photo.id,

                    userEmail:
                        user.email,

                    type:
                        "photo",

                    title:
                        photo.fileName,

                    albumName:
                        photo.albumName ||
                        DEFAULT_ALBUM,

                    favorite:
                        favorites[
                            photo.id
                        ] || false,

                    file:
                        `${API_BASE_URL}${photo.filePath}`,

                    fileName:
                        photo.fileName,

                    date:
                        photo.uploadedAt
                };
            }
        );


    } catch (error) {

        console.error(
            "Could not load photos:",
            error
        );

        return [];
    }
}


/* =========================================================
   GET VIDEOS FROM BACKEND
   ========================================================= */

async function getBackendVideos() {

    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/videos?userId=${BACKEND_USER_ID}`
            );


        if (!response.ok) {

            const errorText =
                await response.text();

            throw new Error(
                errorText ||
                "Failed to load videos"
            );
        }


        const videos =
            await response.json();


        return videos.map(
            video => {

                return {

                    id:
                        `video-${video.id}`,

                    backendId:
                        video.id,

                    userEmail:
                        user.email,

                    type:
                        "video",

                    title:
                        video.fileName,

                    albumName:
                        video.albumName ||
                        "My Videos",

                    file:
                        `${API_BASE_URL}${video.filePath}`,

                    fileName:
                        video.fileName,

                    date:
                        video.uploadedAt
                };
            }
        );


    } catch (error) {

        console.error(
            "Could not load videos:",
            error
        );

        return [];
    }
}


/* =========================================================
   GROUP PHOTOS
   ========================================================= */

function groupPhotosIntoAlbums(
    photos
) {

    const albums = {};


    photos.forEach(
        photo => {

            const albumName =
                photo.albumName ||
                DEFAULT_ALBUM;


            if (!albums[albumName]) {

                albums[albumName] = {

                    id:
                        "album-" +
                        encodeURIComponent(
                            albumName
                        ),

                    userEmail:
                        user.email,

                    type:
                        "album",

                    title:
                        albumName,

                    albumName:
                        albumName,

                    favorite:
                        false,

                    photos:
                        [],

                    date:
                        photo.date
                };
            }


            albums[
                albumName
            ].photos.push(
                photo
            );


            if (
                photo.favorite
            ) {

                albums[
                    albumName
                ].favorite = true;
            }


            if (
                new Date(photo.date) >
                new Date(
                    albums[
                        albumName
                    ].date
                )
            ) {

                albums[
                    albumName
                ].date =
                    photo.date;
            }
        }
    );


    return Object.values(
        albums
    );
}


/* =========================================================
   GROUP VIDEOS
   ========================================================= */

function groupVideosIntoAlbums(
    videos
) {

    const albums = {};


    videos.forEach(
        video => {

            const albumName =
                video.albumName ||
                "My Videos";


            if (!albums[albumName]) {

                albums[albumName] = {

                    id:
                        "video-album-" +
                        encodeURIComponent(
                            albumName
                        ),

                    userEmail:
                        user.email,

                    type:
                        "video-album",

                    title:
                        albumName,

                    albumName:
                        albumName,

                    videos:
                        [],

                    date:
                        video.date
                };
            }


            albums[
                albumName
            ].videos.push(
                video
            );


            if (
                new Date(video.date) >
                new Date(
                    albums[
                        albumName
                    ].date
                )
            ) {

                albums[
                    albumName
                ].date =
                    video.date;
            }
        }
    );


    return Object.values(
        albums
    );
}


/* =========================================================
   OPEN MEMORY EDITOR
   ========================================================= */

function openMemoryEditor() {

    const modal =
        document.getElementById(
            "memoryModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.add(
        "show"
    );


    resetEditor();
}


/* =========================================================
   CLOSE MEMORY EDITOR
   ========================================================= */

function closeMemoryEditor() {

    if (
        mediaRecorder &&
        mediaRecorder.state === "recording"
    ) {

        stopRecording();
    }


    const modal =
        document.getElementById(
            "memoryModal"
        );


    if (modal) {

        modal.classList.remove(
            "show"
        );
    }
}


/* =========================================================
   RESET EDITOR
   ========================================================= */

function resetEditor() {

    selectedType = "photo";

    recordedBlob = null;

    recordedChunks = [];


    const title =
        document.getElementById(
            "memoryTitle"
        );

    if (title) {
        title.value = "";
    }


    const album =
        document.getElementById(
            "albumName"
        );

    if (album) {
        album.value = "";
    }


    const place =
        document.getElementById(
            "memoryPlace"
        );

    if (place) {
        place.value = "";
    }


    const description =
        document.getElementById(
            "memoryDescription"
        );

    if (description) {
        description.value = "";
    }


    const favorite =
        document.getElementById(
            "memoryFavorite"
        );

    if (favorite) {
        favorite.checked = false;
    }


    const file =
        document.getElementById(
            "memoryFile"
        );

    if (file) {
        file.value = "";
    }


    const preview =
        document.getElementById(
            "filePreview"
        );

    if (preview) {

        preview.innerHTML =
            "Choose a file or start recording.";
    }


    const timer =
        document.getElementById(
            "recordingTimer"
        );

    if (timer) {

        timer.textContent =
            "00:00";
    }


    const download =
        document.getElementById(
            "downloadRecording"
        );

    if (download) {

        download.style.display =
            "none";
    }


    selectMemoryType(
        "photo"
    );
}


/* =========================================================
   SELECT MEMORY TYPE
   ========================================================= */

function selectMemoryType(
    type
) {

    selectedType = type;


    document
        .querySelectorAll(
            ".type-btn"
        )
        .forEach(
            button => {

                button.classList.remove(
                    "active"
                );


                if (
                    button.dataset.type ===
                    type
                ) {

                    button.classList.add(
                        "active"
                    );
                }
            }
        );


    const fileInput =
        document.getElementById(
            "memoryFile"
        );


    const recordButton =
        document.getElementById(
            "recordButton"
        );


    const albumGroup =
        document.getElementById(
            "albumNameGroup"
        );


    /* =====================================================
       PHOTO
       ===================================================== */

    if (
        type === "photo"
    ) {

        if (fileInput) {

            fileInput.accept =
                "image/*";

            fileInput.multiple =
                true;
        }


        if (recordButton) {

            recordButton.style.display =
                "none";
        }


        if (albumGroup) {

            albumGroup.style.display =
                "block";
        }


        return;
    }


    /* =====================================================
       VIDEO
       ===================================================== */

    if (
        type === "video"
    ) {

        if (fileInput) {

            fileInput.accept =
                "video/*";

            /* IMPORTANT */

            fileInput.multiple =
                true;
        }


        if (recordButton) {

            recordButton.style.display =
                "inline-flex";

            recordButton.type =
                "button";

            recordButton.textContent =
                "🎥 Start Recording";
        }


        if (albumGroup) {

            albumGroup.style.display =
                "block";
        }


        return;
    }


    /* =====================================================
       REEL
       ===================================================== */

    if (
        type === "reel"
    ) {

        if (fileInput) {

            fileInput.accept =
                "video/*";

            fileInput.multiple =
                false;
        }


        if (recordButton) {

            recordButton.style.display =
                "inline-flex";

            recordButton.type =
                "button";

            recordButton.textContent =
                "🎥 Start Recording";
        }


        if (albumGroup) {

            albumGroup.style.display =
                "none";
        }


        return;
    }


    /* =====================================================
       VOICE
       ===================================================== */

    if (
        type === "voice"
    ) {

        if (fileInput) {

            fileInput.accept =
                "audio/*";

            fileInput.multiple =
                false;
        }


        if (recordButton) {

            recordButton.style.display =
                "inline-flex";

            recordButton.type =
                "button";

            recordButton.textContent =
                "🎙 Start Recording";
        }


        if (albumGroup) {

            albumGroup.style.display =
                "none";
        }
    }
}


/* =========================================================
   FILE PREVIEW
   ========================================================= */

function previewFile(
    event
) {

    const files =
        Array.from(
            event.target.files || []
        );


    if (!files.length) {
        return;
    }


    const preview =
        document.getElementById(
            "filePreview"
        );


    if (!preview) {
        return;
    }


    preview.innerHTML = "";


    /* MULTIPLE PHOTOS */

    if (
        selectedType === "photo"
    ) {

        files.forEach(
            file => {

                const image =
                    document.createElement(
                        "img"
                    );


                image.src =
                    URL.createObjectURL(
                        file
                    );


                image.alt =
                    file.name;


                preview.appendChild(
                    image
                );
            }
        );


        return;
    }


    /* MULTIPLE VIDEOS */

    if (
        selectedType === "video"
    ) {

        files.forEach(
            file => {

                const wrapper =
                    document.createElement(
                        "div"
                    );


                wrapper.className =
                    "video-preview-item";


                const video =
                    document.createElement(
                        "video"
                    );


                video.src =
                    URL.createObjectURL(
                        file
                    );


                video.controls =
                    true;


                video.preload =
                    "metadata";


                const name =
                    document.createElement(
                        "p"
                    );


                name.textContent =
                    file.name;


                wrapper.appendChild(
                    video
                );


                wrapper.appendChild(
                    name
                );


                preview.appendChild(
                    wrapper
                );
            }
        );


        return;
    }


    /* REEL */

    if (
        selectedType === "reel"
    ) {

        const video =
            document.createElement(
                "video"
            );


        video.src =
            URL.createObjectURL(
                files[0]
            );


        video.controls =
            true;


        preview.appendChild(
            video
        );


        return;
    }


    /* VOICE */

    if (
        selectedType === "voice"
    ) {

        const audio =
            document.createElement(
                "audio"
            );


        audio.src =
            URL.createObjectURL(
                files[0]
            );


        audio.controls =
            true;


        preview.appendChild(
            audio
        );
    }
}


/* =========================================================
   RECORDING BUTTON SETUP
   ========================================================= */

function setupRecordingButton() {

    const recordButton =
        document.getElementById(
            "recordButton"
        );


    if (!recordButton) {
        return;
    }


    recordButton.type =
        "button";


    /* Avoid duplicate event listeners */

    recordButton.onclick =
        function(event) {

            event.preventDefault();

            toggleRecording();
        };
}


/* =========================================================
   START / STOP RECORDING
   ========================================================= */

async function toggleRecording() {

    /* STOP */

    if (
        mediaRecorder &&
        mediaRecorder.state ===
        "recording"
    ) {

        stopRecording();

        return;
    }


    /* CHECK SUPPORT */

    if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
    ) {

        alert(
            "Your browser does not support camera/microphone recording."
        );

        return;
    }


    /* ONLY VIDEO / VOICE */

    if (
        selectedType !== "video" &&
        selectedType !== "voice"
    ) {

        alert(
            "Recording is available for Video and Voice."
        );

        return;
    }


    try {

        let constraints;


        /* VIDEO */

        if (
            selectedType === "video"
        ) {

            constraints = {

                video: true,

                audio: true
            };
        }


        /* VOICE */

        else {

            constraints = {

                audio: true
            };
        }


        /* REQUEST PERMISSION */

        recordingStream =
            await navigator
                .mediaDevices
                .getUserMedia(
                    constraints
                );


        recordedChunks = [];


        let mimeType = "";


        /* VIDEO FORMAT */

        if (
            selectedType === "video"
        ) {

            if (
                MediaRecorder.isTypeSupported(
                    "video/webm;codecs=vp9,opus"
                )
            ) {

                mimeType =
                    "video/webm;codecs=vp9,opus";

            } else if (
                MediaRecorder.isTypeSupported(
                    "video/webm"
                )
            ) {

                mimeType =
                    "video/webm";
            }
        }


        /* AUDIO FORMAT */

        if (
            selectedType === "voice"
        ) {

            if (
                MediaRecorder.isTypeSupported(
                    "audio/webm"
                )
            ) {

                mimeType =
                    "audio/webm";
            }
        }


        /* CREATE MEDIA RECORDER */

        mediaRecorder =
            mimeType

                ? new MediaRecorder(
                    recordingStream,
                    {
                        mimeType:
                            mimeType
                    }
                )

                : new MediaRecorder(
                    recordingStream
                );


        /* DATA */

        mediaRecorder.ondataavailable =
            function(event) {

                if (
                    event.data &&
                    event.data.size > 0
                ) {

                    recordedChunks.push(
                        event.data
                    );
                }
            };


        /* STOP EVENT */

        mediaRecorder.onstop =
            function() {

                const finalType =
                    mediaRecorder.mimeType ||
                    (
                        selectedType ===
                        "video"

                            ? "video/webm"

                            : "audio/webm"
                    );


                recordedBlob =
                    new Blob(
                        recordedChunks,
                        {
                            type:
                                finalType
                        }
                    );


                showRecordedMedia(
                    recordedBlob
                );


                createDownloadLink(
                    recordedBlob
                );


                if (
                    recordingStream
                ) {

                    recordingStream
                        .getTracks()
                        .forEach(
                            track =>
                                track.stop()
                        );
                }


                recordingStream =
                    null;
            };


        /* START */

        mediaRecorder.start(
            1000
        );


        recordingStartTime =
            Date.now();


        startRecordingTimer();


        const recordButton =
            document.getElementById(
                "recordButton"
            );


        if (recordButton) {

            recordButton.textContent =
                "⏹ Stop Recording";

            recordButton.classList.add(
                "recording"
            );
        }


    } catch (error) {

        console.error(
            "Recording error:",
            error
        );


        if (
            error.name ===
            "NotAllowedError"
        ) {

            alert(
                "Camera/microphone permission was denied.\n\nPlease click Allow when the browser asks for permission."
            );

        } else if (
            error.name ===
            "NotFoundError"
        ) {

            alert(
                "No camera or microphone was found."
            );

        } else {

            alert(
                "Could not start recording.\n\n" +
                error.message
            );
        }
    }
}


/* =========================================================
   STOP RECORDING
   ========================================================= */

function stopRecording() {

    if (
        mediaRecorder &&
        mediaRecorder.state ===
        "recording"
    ) {

        mediaRecorder.stop();
    }


    stopRecordingTimer();


    const recordButton =
        document.getElementById(
            "recordButton"
        );


    if (recordButton) {

        recordButton.classList.remove(
            "recording"
        );


        if (
            selectedType === "voice"
        ) {

            recordButton.textContent =
                "🎙 Start Recording";

        } else {

            recordButton.textContent =
                "🎥 Start Recording";
        }
    }
}


/* =========================================================
   RECORDING TIMER
   ========================================================= */

function startRecordingTimer() {

    const timer =
        document.getElementById(
            "recordingTimer"
        );


    if (!timer) {
        return;
    }


    timer.style.display =
        "block";


    recordingTimerInterval =
        setInterval(
            function() {

                const elapsed =
                    Math.floor(
                        (
                            Date.now() -
                            recordingStartTime
                        ) / 1000
                    );


                const minutes =
                    Math.floor(
                        elapsed / 60
                    );


                const seconds =
                    elapsed % 60;


                timer.textContent =
                    String(minutes)
                        .padStart(
                            2,
                            "0"
                        ) +
                    ":" +
                    String(seconds)
                        .padStart(
                            2,
                            "0"
                        );

            },
            1000
        );
}


function stopRecordingTimer() {

    if (
        recordingTimerInterval
    ) {

        clearInterval(
            recordingTimerInterval
        );

        recordingTimerInterval =
            null;
    }
}


/* =========================================================
   SHOW RECORDED MEDIA
   ========================================================= */

function showRecordedMedia(
    blob
) {

    const preview =
        document.getElementById(
            "filePreview"
        );


    if (!preview) {
        return;
    }


    const url =
        URL.createObjectURL(
            blob
        );


    preview.innerHTML = "";


    if (
        selectedType === "voice"
    ) {

        const audio =
            document.createElement(
                "audio"
            );


        audio.src =
            url;


        audio.controls =
            true;


        preview.appendChild(
            audio
        );


        return;
    }


    const video =
        document.createElement(
            "video"
        );


    video.src =
        url;


    video.controls =
        true;


    video.autoplay =
        false;


    video.style.maxWidth =
        "100%";


    preview.appendChild(
        video
    );
}


/* =========================================================
   DOWNLOAD RECORDING
   ========================================================= */

function createDownloadLink(
    blob
) {

    const link =
        document.getElementById(
            "downloadRecording"
        );


    if (!link) {
        return;
    }


    const url =
        URL.createObjectURL(
            blob
        );


    link.href =
        url;


    link.download =
        selectedType === "voice"

            ? "echo-voice-recording.webm"

            : "echo-video-recording.webm";


    link.style.display =
        "inline-flex";
}


/* =========================================================
   SAVE MEMORY
   ========================================================= */

async function saveMemory() {

    const titleElement =
        document.getElementById(
            "memoryTitle"
        );


    const albumElement =
        document.getElementById(
            "albumName"
        );


    const placeElement =
        document.getElementById(
            "memoryPlace"
        );


    const descriptionElement =
        document.getElementById(
            "memoryDescription"
        );


    const favoriteElement =
        document.getElementById(
            "memoryFavorite"
        );


    const fileInput =
        document.getElementById(
            "memoryFile"
        );


    const title =
        titleElement
            ? titleElement.value.trim()
            : "";


    const albumName =
        albumElement
            ? albumElement.value.trim()
            : "";


    const place =
        placeElement
            ? placeElement.value.trim()
            : "";


    const description =
        descriptionElement
            ? descriptionElement.value.trim()
            : "";


    const favorite =
        favoriteElement
            ? favoriteElement.checked
            : false;


    const files =
        fileInput
            ? Array.from(
                fileInput.files || []
            )
            : [];


    /* =====================================================
       PHOTO UPLOAD
       ===================================================== */

    if (
        selectedType === "photo"
    ) {

        if (!files.length) {

            alert(
                "Please choose at least one photo."
            );

            return;
        }


        const finalAlbum =
            albumName ||
            DEFAULT_ALBUM;


        const formData =
            new FormData();


        files.forEach(
            file => {

                formData.append(
                    "files",
                    file
                );
            }
        );


        try {

            const response =
                await fetch(

                    `${API_BASE_URL}/api/photos/upload` +
                    `?userId=${BACKEND_USER_ID}` +
                    `&albumName=${encodeURIComponent(
                        finalAlbum
                    )}`,

                    {
                        method:
                            "POST",

                        body:
                            formData
                    }
                );


            if (!response.ok) {

                const errorText =
                    await response.text();

                throw new Error(
                    errorText ||
                    "Photo upload failed"
                );
            }


            const savedPhotos =
                await response.json();


            if (
                favorite
            ) {

                const favorites =
                    getPhotoFavorites();


                savedPhotos.forEach(
                    photo => {

                        favorites[
                            photo.id
                        ] = true;
                    }
                );


                savePhotoFavorites(
                    favorites
                );
            }


            closeMemoryEditor();
            /* =========================================================
   UPDATE MEMORY STATISTICS
   ========================================================= */

function updateMemoryStatistics(
    photos,
    videos,
    localMemories
) {

    const photoAlbums =
        groupPhotosIntoAlbums(
            photos
        );


    const videoAlbums =
        groupVideosIntoAlbums(
            videos
        );


    const reels =
        localMemories.filter(
            memory =>
                memory.type === "reel"
        );


    const voice =
        localMemories.filter(
            memory =>
                memory.type === "voice"
        );


    const favorites =
        photos.filter(
            photo =>
                photo.favorite
        ).length

        +

        localMemories.filter(
            memory =>
                memory.favorite
        ).length;


    const photoCount =
        document.getElementById(
            "photoAlbumCount"
        );


    const videoCount =
        document.getElementById(
            "videoAlbumCount"
        );


    const reelCount =
        document.getElementById(
            "reelCount"
        );


    const voiceCount =
        document.getElementById(
            "voiceCount"
        );


    const favoriteCount =
        document.getElementById(
            "favoriteCount"
        );


    if (photoCount) {

        photoCount.textContent =
            photoAlbums.length;
    }


    if (videoCount) {

        videoCount.textContent =
            videoAlbums.length;
    }


    if (reelCount) {

        reelCount.textContent =
            reels.length;
    }


    if (voiceCount) {

        voiceCount.textContent =
            voice.length;
    }


    if (favoriteCount) {

        favoriteCount.textContent =
            favorites;
    }
}

            await renderMemories();


            showSaveMessage(
                `✓ ${files.length} photo${
                    files.length === 1
                        ? ""
                        : "s"
                } saved to "${finalAlbum}"`
            );


        } catch (error) {

            console.error(
                "Photo upload error:",
                error
            );


            alert(
                "Could not upload photo(s).\n\n" +
                error.message
            );
        }


        return;
    }


    /* =====================================================
       VIDEO UPLOAD
       ===================================================== */

    if (
        selectedType === "video"
    ) {

        if (
            !files.length &&
            !recordedBlob
        ) {

            alert(
                "Please choose at least one video or record a video."
            );

            return;
        }


        const finalAlbum =
            albumName ||
            "My Videos";


        try {

            const formData =
                new FormData();


            /* RECORDED VIDEO */

            if (
                recordedBlob
            ) {

                formData.append(
                    "files",
                    recordedBlob,
                    title
                        ? `${title}.webm`
                        : "echo-video-recording.webm"
                );
            }


            /* MULTIPLE VIDEO FILES */

            else {

                files.forEach(
                    file => {

                        formData.append(
                            "files",
                            file
                        );
                    }
                );
            }


            const response =
                await fetch(

                    `${API_BASE_URL}/api/videos/upload` +
                    `?userId=${BACKEND_USER_ID}` +
                    `&albumName=${encodeURIComponent(
                        finalAlbum
                    )}`,

                    {
                        method:
                            "POST",

                        body:
                            formData
                    }
                );


            if (!response.ok) {

                const errorText =
                    await response.text();

                throw new Error(
                    errorText ||
                    "Video upload failed"
                );
            }


            await response.json();


            recordedBlob =
                null;


            closeMemoryEditor();

            await renderMemories();


            const numberUploaded =
                files.length ||
                1;


            showSaveMessage(
                `✓ ${numberUploaded} video${
                    numberUploaded === 1
                        ? ""
                        : "s"
                } saved to "${finalAlbum}"`
            );


        } catch (error) {

            console.error(
                "Video upload error:",
                error
            );


            alert(
                "Could not upload video(s).\n\n" +
                error.message
            );
        }


        return;
    }


    /* =====================================================
       REEL
       ===================================================== */

    if (
        selectedType === "reel"
    ) {

        if (!files.length) {

            alert(
                "Please choose a reel."
            );

            return;
        }


        const file =
            files[0];


        const reader =
            new FileReader();


        reader.onload =
            function() {

                const memory = {

                    id:
                        Date.now()
                            .toString(),

                    userEmail:
                        user.email,

                    type:
                        "reel",

                    title:
                        title ||
                        file.name,

                    place:
                        place,

                    description:
                        description,

                    favorite:
                        favorite,

                    file:
                        reader.result,

                    fileName:
                        file.name,

                    date:
                        new Date()
                            .toISOString()
                };


                const memories =
                    getLocalMemories();


                memories.unshift(
                    memory
                );


                saveMemories(
                    memories
                );


                closeMemoryEditor();

                renderMemories();


                showSaveMessage(
                    "✓ Reel saved"
                );
            };


        reader.readAsDataURL(
            file
        );


        return;
    }


    /* =====================================================
       VOICE
       ===================================================== */

    if (
        selectedType === "voice"
    ) {

        if (
            !files.length &&
            !recordedBlob
        ) {

            alert(
                "Please choose an audio file or record your voice."
            );

            return;
        }


        const blob =
            recordedBlob ||
            files[0];


        const reader =
            new FileReader();


        reader.onload =
            function() {

                const memory = {

                    id:
                        Date.now()
                            .toString(),

                    userEmail:
                        user.email,

                    type:
                        "voice",

                    title:
                        title ||
                        (
                            files[0]
                                ? files[0].name
                                : "Voice Recording"
                        ),

                    place:
                        place,

                    description:
                        description,

                    favorite:
                        favorite,

                    file:
                        reader.result,

                    date:
                        new Date()
                            .toISOString()
                };


                const memories =
                    getLocalMemories();


                memories.unshift(
                    memory
                );


                saveMemories(
                    memories
                );


                recordedBlob =
                    null;


                closeMemoryEditor();

                renderMemories();


                showSaveMessage(
                    "✓ Voice saved"
                );
            };


        reader.readAsDataURL(
            blob
        );
    }
}


/* =========================================================
   DELETE MEMORY
   ========================================================= */

async function deleteMemory(
    id
) {

    if (
        !confirm(
            "Delete this memory?"
        )
    ) {

        return;
    }


    /* PHOTO */

    if (
        String(id).startsWith(
            "photo-"
        )
    ) {

        const photoId =
            String(id).replace(
                "photo-",
                ""
            );


        try {

            const response =
                await fetch(

                    `${API_BASE_URL}/api/photos/${photoId}` +
                    `?userId=${BACKEND_USER_ID}`,

                    {
                        method:
                            "DELETE"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    await response.text()
                );
            }


            const favorites =
                getPhotoFavorites();


            delete favorites[
                photoId
            ];


            savePhotoFavorites(
                favorites
            );


            await renderMemories();


            showSaveMessage(
                "✓ Photo deleted"
            );


        } catch (error) {

            alert(
                "Could not delete photo.\n\n" +
                error.message
            );
        }


        return;
    }


    /* VIDEO */

    if (
        String(id).startsWith(
            "video-"
        )
    ) {

        const videoId =
            String(id).replace(
                "video-",
                ""
            );


        try {

            const response =
                await fetch(

                    `${API_BASE_URL}/api/videos/${videoId}` +
                    `?userId=${BACKEND_USER_ID}`,

                    {
                        method:
                            "DELETE"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    await response.text()
                );
            }


            await renderMemories();


            showSaveMessage(
                "✓ Video deleted"
            );


        } catch (error) {

            alert(
                "Could not delete video.\n\n" +
                error.message
            );
        }


        return;
    }


    /* LOCAL */

    let memories =
        getLocalMemories();


    memories =
        memories.filter(
            memory =>
                memory.id !== id
        );


    saveMemories(
        memories
    );


    renderMemories();
}


/* =========================================================
   DELETE PHOTO ALBUM
   ========================================================= */

async function deleteAlbum(
    encodedAlbumName
) {

    const albumName =
        decodeURIComponent(
            encodedAlbumName
        );


    if (
        !confirm(
            `Delete "${albumName}" album?\n\nAll photos will be deleted.`
        )
    ) {

        return;
    }


    try {

        const response =
            await fetch(

                `${API_BASE_URL}/api/photos/album` +
                `?userId=${BACKEND_USER_ID}` +
                `&albumName=${encodeURIComponent(
                    albumName
                )}`
            );


        if (!response.ok) {

            throw new Error(
                "Could not load album."
            );
        }


        const photos =
            await response.json();


        for (
            const photo of photos
        ) {

            await fetch(

                `${API_BASE_URL}/api/photos/${photo.id}` +
                `?userId=${BACKEND_USER_ID}`,

                {
                    method:
                        "DELETE"
                }
            );
        }


        closeAlbum();


        await renderMemories();


        showSaveMessage(
            "✓ Photo album deleted"
        );


    } catch (error) {

        console.error(
            error
        );


        alert(
            "Could not delete album.\n\n" +
            error.message
        );
    }
}


/* =========================================================
   DELETE VIDEO ALBUM
   ========================================================= */

async function deleteVideoAlbum(
    encodedAlbumName
) {

    const albumName =
        decodeURIComponent(
            encodedAlbumName
        );


    if (
        !confirm(
            `Delete "${albumName}" video album?\n\nAll videos will be permanently deleted.`
        )
    ) {

        return;
    }


    try {

        const response =
            await fetch(

                `${API_BASE_URL}/api/videos/album` +
                `?userId=${BACKEND_USER_ID}` +
                `&albumName=${encodeURIComponent(
                    albumName
                )}`
            );


        if (!response.ok) {

            throw new Error(
                "Could not load video album."
            );
        }


        const videos =
            await response.json();


        for (
            const video of videos
        ) {

            const deleteResponse =
                await fetch(

                    `${API_BASE_URL}/api/videos/${video.id}` +
                    `?userId=${BACKEND_USER_ID}`,

                    {
                        method:
                            "DELETE"
                    }
                );


            if (!deleteResponse.ok) {

                throw new Error(
                    "Could not delete video."
                );
            }
        }


        closeVideoAlbum();


        await renderMemories();


        showSaveMessage(
            "✓ Video album deleted"
        );


    } catch (error) {

        console.error(
            error
        );


        alert(
            "Could not delete video album.\n\n" +
            error.message
        );
    }
}


/* =========================================================
   FAVORITE
   ========================================================= */

async function toggleFavorite(
    id
) {

    if (
        String(id).startsWith(
            "photo-"
        )
    ) {

        const photoId =
            String(id).replace(
                "photo-",
                ""
            );


        const favorites =
            getPhotoFavorites();


        favorites[photoId] =
            !favorites[photoId];


        savePhotoFavorites(
            favorites
        );


        await renderMemories();

        return;
    }


    let memories =
        getLocalMemories();


    memories =
        memories.map(
            memory => {

                if (
                    memory.id === id
                ) {

                    return {

                        ...memory,

                        favorite:
                            !memory.favorite
                    };
                }


                return memory;
            }
        );


    saveMemories(
        memories
    );


    renderMemories();
}


/* =========================================================
   FILTER
   ========================================================= */

function filterMemories(
    filter,
    button
) {

    currentFilter =
        filter;


    document
        .querySelectorAll(
            ".filter-btn"
        )
        .forEach(
            btn =>
                btn.classList.remove(
                    "active"
                )
        );


    if (button) {

        button.classList.add(
            "active"
        );
    }


    renderMemories();
}


/* =========================================================
   RENDER MEMORIES
   ========================================================= */

async function renderMemories() {

    const grid =
        document.getElementById(
            "memoryGrid"
        );


    const empty =
        document.getElementById(
            "emptyState"
        );


    if (
        !grid ||
        !empty
    ) {

        return;
    }


    const searchInput =
        document.getElementById(
            "searchInput"
        );


    const search =
        searchInput
            ? searchInput.value
                .toLowerCase()
            : "";


    /* LOAD BACKEND */

    const photos =
        await getBackendPhotos();


    const videos =
        await getBackendVideos();


    /* GROUP */

    const photoAlbums =
        groupPhotosIntoAlbums(
            photos
        );


    const videoAlbums =
        groupVideosIntoAlbums(
            videos
        );


    const localMemories =
        getLocalMemories();


    /* COMBINE */

    let memories = [

        ...photoAlbums,

        ...videoAlbums,

        ...localMemories
    ];


    /* SEARCH */

    memories =
        memories.filter(
            memory => {

                const title =
                    (
                        memory.title ||
                        ""
                    ).toLowerCase();


                const album =
                    (
                        memory.albumName ||
                        ""
                    ).toLowerCase();


                const description =
                    (
                        memory.description ||
                        ""
                    ).toLowerCase();


                return (

                    title.includes(
                        search
                    )

                    ||

                    album.includes(
                        search
                    )

                    ||

                    description.includes(
                        search
                    )
                );
            }
        );


    /* FILTER */

    if (
        currentFilter ===
        "favorite"
    ) {

        memories =
            memories.filter(
                memory =>
                    memory.favorite
            );
    }


    else if (
        currentFilter ===
        "photo"
    ) {

        memories =
            memories.filter(
                memory =>
                    memory.type ===
                    "album"
            );
    }


    else if (
        currentFilter ===
        "video"
    ) {

        memories =
            memories.filter(
                memory =>
                    memory.type ===
                    "video-album"
            );
    }


    else if (
        currentFilter !==
        "all"
    ) {

        memories =
            memories.filter(
                memory =>
                    memory.type ===
                    currentFilter
            );
    }


    /* SORT */

    memories.sort(
        (a, b) =>
            new Date(b.date) -
            new Date(a.date)
    );


    grid.innerHTML = "";


    if (
        memories.length === 0
    ) {

        empty.style.display =
            "block";

    } else {

        empty.style.display =
            "none";
    }


    memories.forEach(
        memory => {

            grid.innerHTML +=
                createMemoryCard(
                    memory
                );
        }
    );


    const count =
        document.getElementById(
            "memoryCount"
        );


    if (count) {

        count.textContent =
            `${memories.length} ${
                memories.length === 1
                    ? "memory"
                    : "memories"
            }`;
    }
}


/* =========================================================
   CREATE CARD
   ========================================================= */

function createMemoryCard(
    memory
) {

    const date =
        new Date(
            memory.date
        );


    const formattedDate =
        date.toLocaleDateString(
            "en-IN",
            {
                day:
                    "numeric",

                month:
                    "short",

                year:
                    "numeric"
            }
        );


    /* =====================================================
       PHOTO ALBUM
       ===================================================== */

    if (
        memory.type === "album"
    ) {

        const photos =
            memory.photos ||
            [];


        const preview =
            photos
                .slice(
                    0,
                    4
                )
                .map(
                    photo => `

                        <img
                            src="${photo.file}"
                            alt="Photo"
                        >

                    `
                )
                .join("");


        return `

            <article
                class="memory-card album-card"
                onclick="
                    openAlbum(
                        '${encodeURIComponent(
                            memory.albumName
                        )}'
                    )
                "
            >

                <div
                    class="memory-media"
                >

                    <div
                        class="album-preview"
                    >
                        ${preview}
                    </div>


                    <div
                        class="memory-type"
                    >
                        📸 Photo Album
                    </div>


                    <button
                        class="album-delete-btn"
                        title="Delete album"
                        onclick="
                            event.stopPropagation();

                            deleteAlbum(
                                '${encodeURIComponent(
                                    memory.albumName
                                )}'
                            );
                        "
                    >
                        🗑️
                    </button>

                </div>


                <div
                    class="memory-body"
                >

                    <h3>
                        ${escapeHTML(
                            memory.albumName
                        )}
                    </h3>


                    <p
                        class="album-count"
                    >

                        ${photos.length}

                        ${
                            photos.length === 1
                                ? "photo"
                                : "photos"
                        }

                    </p>


                    <div
                        class="memory-footer"
                    >

                        <span>
                            ${formattedDate}
                        </span>


                        <span>
                            Open →
                        </span>

                    </div>

                </div>

            </article>
        `;
    }


    /* =====================================================
       VIDEO ALBUM
       ===================================================== */

    if (
        memory.type ===
        "video-album"
    ) {

        const videos =
            memory.videos ||
            [];


        const firstVideo =
            videos[0];


        return `

            <article
                class="memory-card video-album-card"
                onclick="
                    openVideoAlbum(
                        '${encodeURIComponent(
                            memory.albumName
                        )}'
                    )
                "
            >

                <div
                    class="memory-media video-album-cover"
                >

                    ${
                        firstVideo

                        ? `

                            <video
                                src="${firstVideo.file}"
                                preload="metadata"
                                muted
                            ></video>

                        `

                        : `

                            <div
                                class="empty-video-cover"
                            >
                                🎥
                            </div>

                        `
                    }


                    <div
                        class="video-album-overlay"
                    >
                        ▶
                    </div>


                    <div
                        class="memory-type"
                    >
                        🎥 Video Album
                    </div>


                    <button
                        class="album-delete-btn"
                        title="Delete video album"
                        onclick="
                            event.stopPropagation();

                            deleteVideoAlbum(
                                '${encodeURIComponent(
                                    memory.albumName
                                )}'
                            );
                        "
                    >
                        🗑️
                    </button>

                </div>


                <div
                    class="memory-body"
                >

                    <h3>
                        ${escapeHTML(
                            memory.albumName
                        )}
                    </h3>


                    <p
                        class="album-count"
                    >

                        ${videos.length}

                        ${
                            videos.length === 1
                                ? "video"
                                : "videos"
                        }

                    </p>


                    <div
                        class="memory-footer"
                    >

                        <span>
                            ${formattedDate}
                        </span>


                        <span>
                            Open →
                        </span>

                    </div>

                </div>

            </article>
        `;
    }


    /* =====================================================
       LOCAL MEMORY
       ===================================================== */

    let media = "";


    if (
        memory.type === "video" ||
        memory.type === "reel"
    ) {

        media = `

            <video
                src="${memory.file}"
                controls
                preload="metadata"
                onclick="
                    event.stopPropagation()
                "
            ></video>

        `;
    }


    else if (
        memory.type === "voice"
    ) {

        media = `

            <div
                class="voice-preview"
            >

                🎙

                <audio
                    src="${memory.file}"
                    controls
                ></audio>

            </div>

        `;
    }


    return `

        <article
            class="memory-card"
        >

            <div
                class="memory-media"
            >

                ${media}


                <button
                    class="favorite-btn"
                    onclick="
                        event.stopPropagation();

                        toggleFavorite(
                            '${memory.id}'
                        );
                    "
                >

                    ${
                        memory.favorite
                            ? "⭐"
                            : "☆"
                    }

                </button>

            </div>


            <div
                class="memory-body"
            >

                <h3>
                    ${escapeHTML(
                        memory.title ||
                        "Untitled Memory"
                    )}
                </h3>


                ${
                    memory.description

                    ? `

                        <p>
                            ${escapeHTML(
                                memory.description
                            )}
                        </p>

                    `

                    : ""
                }


                <div
                    class="memory-footer"
                >

                    <span>
                        ${formattedDate}
                    </span>


                    <button
                        class="delete-memory"
                        onclick="
                            event.stopPropagation();

                            deleteMemory(
                                '${memory.id}'
                            );
                        "
                    >
                        🗑️
                    </button>

                </div>

            </div>

        </article>
    `;
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHTML(
    text
) {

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
/* =========================================================
   PHOTO ALBUM VIEWER
   ========================================================= */

async function openAlbum(encodedAlbumName) {

    const albumName =
        decodeURIComponent(encodedAlbumName);

    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/photos/album` +
                `?userId=${BACKEND_USER_ID}` +
                `&albumName=${encodeURIComponent(albumName)}`
            );

        if (!response.ok) {

            throw new Error(
                await response.text() ||
                "Could not load album."
            );
        }

        const photos =
            await response.json();

        if (!photos.length) {

            alert("This album is empty.");
            return;
        }

        currentAlbum = {

            albumName: albumName,

            photos:
                photos.map(photo => ({

                    id: photo.id,

                    fileName:
                        photo.fileName,

                    file:
                        `${API_BASE_URL}${photo.filePath}`
                }))
        };

        currentAlbumIndex = 0;

        const viewer =
            document.getElementById(
                "albumViewer"
            );

        const title =
            document.getElementById(
                "albumViewerTitle"
            );

        if (title) {

            title.textContent =
                albumName;
        }

        if (viewer) {

            viewer.classList.add(
                "show"
            );
        }

        showAlbumPhoto();

    } catch (error) {

        console.error(
            "Open album error:",
            error
        );

        alert(
            "Could not open album.\n\n" +
            error.message
        );
    }
}


/* =========================================================
   SHOW PHOTO
   ========================================================= */

function showAlbumPhoto() {

    if (
        !currentAlbum ||
        !currentAlbum.photos.length
    ) {
        return;
    }

    const photo =
        currentAlbum.photos[
            currentAlbumIndex
        ];

    const image =
        document.getElementById(
            "albumMainImage"
        );

    if (image) {

        image.src =
            photo.file;

        image.alt =
            photo.fileName ||
            "Album photo";
    }

    const counter =
        document.getElementById(
            "albumPhotoCounter"
        );

    if (counter) {

        counter.textContent =
            `${currentAlbumIndex + 1} / ${
                currentAlbum.photos.length
            }`;
    }


    /* PHOTO THUMBNAILS */

    const thumbnails =
        document.getElementById(
            "albumThumbnails"
        );

    if (thumbnails) {

        thumbnails.innerHTML = "";

        currentAlbum.photos.forEach(
            (item, index) => {

                const thumb =
                    document.createElement(
                        "img"
                    );

                thumb.src =
                    item.file;

                thumb.alt =
                    item.fileName ||
                    "Photo";

                thumb.title =
                    item.fileName ||
                    "Photo";


                if (
                    index ===
                    currentAlbumIndex
                ) {

                    thumb.classList.add(
                        "active"
                    );
                }


                thumb.addEventListener(
                    "click",
                    function(event) {

                        event.stopPropagation();

                        currentAlbumIndex =
                            index;

                        showAlbumPhoto();
                    }
                );


                thumbnails.appendChild(
                    thumb
                );
            }
        );
    }
}


/* =========================================================
   NEXT PHOTO
   ========================================================= */

function nextAlbumPhoto() {

    if (
        !currentAlbum ||
        !currentAlbum.photos.length
    ) {
        return;
    }

    currentAlbumIndex =
        (
            currentAlbumIndex + 1
        ) %
        currentAlbum.photos.length;

    showAlbumPhoto();
}


/* =========================================================
   PREVIOUS PHOTO
   ========================================================= */

function previousAlbumPhoto() {

    if (
        !currentAlbum ||
        !currentAlbum.photos.length
    ) {
        return;
    }

    currentAlbumIndex =
        (
            currentAlbumIndex -
            1 +
            currentAlbum.photos.length
        ) %
        currentAlbum.photos.length;

    showAlbumPhoto();
}


/* =========================================================
   CLOSE PHOTO ALBUM
   ========================================================= */

function closeAlbum() {

    const viewer =
        document.getElementById(
            "albumViewer"
        );

    if (viewer) {

        viewer.classList.remove(
            "show"
        );
    }

    currentAlbum = null;

    currentAlbumIndex = 0;
}


/* =========================================================
   DOWNLOAD CURRENT PHOTO
   ========================================================= */

function downloadCurrentPhoto() {

    if (
        !currentAlbum ||
        !currentAlbum.photos.length
    ) {
        return;
    }

    const photo =
        currentAlbum.photos[
            currentAlbumIndex
        ];

    downloadFile(
        photo.file,
        photo.fileName
    );
}


/* =========================================================
   DOWNLOAD ALL PHOTOS
   ========================================================= */

async function downloadAllPhotos() {

    if (
        !currentAlbum ||
        !currentAlbum.photos.length
    ) {
        return;
    }

    showSaveMessage(
        "Starting photo downloads..."
    );


    for (
        const photo of
        currentAlbum.photos
    ) {

        downloadFile(
            photo.file,
            photo.fileName
        );

        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    500
                )
        );
    }


    showSaveMessage(
        "✓ All photos downloaded"
    );
}


/* =========================================================
   VIDEO ALBUM VIEWER
   ========================================================= */

async function openVideoAlbum(
    encodedAlbumName
) {

    const albumName =
        decodeURIComponent(
            encodedAlbumName
        );

    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/videos/album` +
                `?userId=${BACKEND_USER_ID}` +
                `&albumName=${encodeURIComponent(
                    albumName
                )}`
            );


        if (!response.ok) {

            throw new Error(
                await response.text() ||
                "Could not load video album."
            );
        }


        const videos =
            await response.json();


        if (!videos.length) {

            alert(
                "This video album is empty."
            );

            return;
        }


        currentVideoAlbum = {

            albumName: albumName,

            videos:
                videos.map(video => ({

                    id:
                        video.id,

                    fileName:
                        video.fileName,

                    file:
                        `${API_BASE_URL}${video.filePath}`,

                    uploadedAt:
                        video.uploadedAt
                }))
        };


        currentVideoIndex = 0;


        const viewer =
            document.getElementById(
                "videoAlbumViewer"
            );


        const title =
            document.getElementById(
                "videoAlbumViewerTitle"
            );


        if (title) {

            title.textContent =
                albumName;
        }


        if (viewer) {

            viewer.classList.add(
                "show"
            );
        }


        showVideoAlbumItem();


    } catch (error) {

        console.error(
            "Open video album error:",
            error
        );


        alert(
            "Could not open video album.\n\n" +
            error.message
        );
    }
}


/* =========================================================
   SHOW VIDEO
   ========================================================= */

function showVideoAlbumItem() {

    if (
        !currentVideoAlbum ||
        !currentVideoAlbum.videos.length
    ) {
        return;
    }


    const video =
        currentVideoAlbum.videos[
            currentVideoIndex
        ];


    const player =
        document.getElementById(
            "videoAlbumPlayer"
        );


    if (player) {

        player.pause();

        player.src =
            video.file;

        player.load();
    }


    const fileName =
        document.getElementById(
            "videoAlbumFileName"
        );


    if (fileName) {

        fileName.textContent =
            video.fileName;
    }


    const counter =
        document.getElementById(
            "videoAlbumCounter"
        );


    if (counter) {

        counter.textContent =
            `${currentVideoIndex + 1} / ${
                currentVideoAlbum.videos.length
            }`;
    }
}


/* =========================================================
   NEXT VIDEO
   ========================================================= */

function nextVideoAlbumItem() {

    if (
        !currentVideoAlbum ||
        !currentVideoAlbum.videos.length
    ) {
        return;
    }


    currentVideoIndex =
        (
            currentVideoIndex + 1
        ) %
        currentVideoAlbum.videos.length;


    showVideoAlbumItem();
}


/* =========================================================
   PREVIOUS VIDEO
   ========================================================= */

function previousVideoAlbumItem() {

    if (
        !currentVideoAlbum ||
        !currentVideoAlbum.videos.length
    ) {
        return;
    }


    currentVideoIndex =
        (
            currentVideoIndex -
            1 +
            currentVideoAlbum.videos.length
        ) %
        currentVideoAlbum.videos.length;


    showVideoAlbumItem();
}


/* =========================================================
   CLOSE VIDEO ALBUM
   ========================================================= */

function closeVideoAlbum() {

    const viewer =
        document.getElementById(
            "videoAlbumViewer"
        );


    const player =
        document.getElementById(
            "videoAlbumPlayer"
        );


    if (player) {

        player.pause();

        player.removeAttribute(
            "src"
        );

        player.load();
    }


    if (viewer) {

        viewer.classList.remove(
            "show"
        );
    }


    currentVideoAlbum = null;

    currentVideoIndex = 0;
}


/* =========================================================
   DOWNLOAD CURRENT VIDEO
   ========================================================= */

function downloadCurrentVideo() {

    if (
        !currentVideoAlbum ||
        !currentVideoAlbum.videos.length
    ) {
        return;
    }


    const video =
        currentVideoAlbum.videos[
            currentVideoIndex
        ];


    downloadFile(
        video.file,
        video.fileName
    );
}


/* =========================================================
   DOWNLOAD ALL VIDEOS
   ========================================================= */

async function downloadAllVideos() {

    if (
        !currentVideoAlbum ||
        !currentVideoAlbum.videos.length
    ) {
        return;
    }


    showSaveMessage(
        "Starting video downloads..."
    );


    for (
        const video of
        currentVideoAlbum.videos
    ) {

        downloadFile(
            video.file,
            video.fileName
        );


        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    700
                )
        );
    }


    showSaveMessage(
        "✓ All videos downloaded"
    );
}


/* =========================================================
   DOWNLOAD FILE
   ========================================================= */

function downloadFile(
    url,
    fileName
) {

    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        fileName ||
        "echo-file";


    link.target =
        "_blank";


    link.rel =
        "noopener";


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();
}


/* =========================================================
   KEYBOARD CONTROLS
   ========================================================= */

document.addEventListener(
    "keydown",
    function(event) {


        /* PHOTO ALBUM */

        if (currentAlbum) {

            if (
                event.key ===
                "Escape"
            ) {

                closeAlbum();

                return;
            }


            if (
                event.key ===
                "ArrowRight"
            ) {

                nextAlbumPhoto();

                return;
            }


            if (
                event.key ===
                "ArrowLeft"
            ) {

                previousAlbumPhoto();

                return;
            }
        }


        /* VIDEO ALBUM */

        if (currentVideoAlbum) {

            if (
                event.key ===
                "Escape"
            ) {

                closeVideoAlbum();

                return;
            }


            if (
                event.key ===
                "ArrowRight"
            ) {

                nextVideoAlbumItem();

                return;
            }


            if (
                event.key ===
                "ArrowLeft"
            ) {

                previousVideoAlbumItem();

                return;
            }
        }
    }
);


/* =========================================================
   CLOSE VIEWER BY CLICKING BACKDROP
   ========================================================= */

document.addEventListener(
    "click",
    function(event) {


        const photoViewer =
            document.getElementById(
                "albumViewer"
            );


        if (
            photoViewer &&
            event.target ===
            photoViewer
        ) {

            closeAlbum();
        }


        const videoViewer =
            document.getElementById(
                "videoAlbumViewer"
            );


        if (
            videoViewer &&
            event.target ===
            videoViewer
        ) {

            closeVideoAlbum();
        }
    }
);


/* =========================================================
   SEARCH
   ========================================================= */

const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchInput) {

    searchInput.addEventListener(
        "input",
        renderMemories
    );
}


/* =========================================================
   MESSAGE
   ========================================================= */

function showSaveMessage(
    text
) {

    const message =
        document.createElement(
            "div"
        );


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
                "13px",

            zIndex:
                "99999"
        }
    );


    document.body.appendChild(
        message
    );


    setTimeout(
        () => {

            message.remove();

        },
        1800
    );
}


/* =========================================================
   INITIALIZE
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async function() {


        const addButton =
            document.getElementById(
                "addMemoryButton"
            );


        if (addButton) {

            addButton.onclick =
                openMemoryEditor;
        }


        const fileInput =
            document.getElementById(
                "memoryFile"
            );


        if (fileInput) {

            fileInput.addEventListener(
                "change",
                previewFile
            );
        }


        setupRecordingButton();


        await renderMemories();
    }
);