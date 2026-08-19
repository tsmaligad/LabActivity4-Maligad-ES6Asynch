const API_URL = "https://jsonplaceholder.typicode.com/posts";



const postsContainer = document.querySelector("#postsContainer");
const searchInput = document.querySelector("#searchInput");
const userFilter = document.querySelector("#userFilter");
const sortPosts = document.querySelector("#sortPosts");
const refreshBtn = document.querySelector("#refreshBtn");
const statusMessage = document.querySelector("#statusMessage");


const totalPostsElement = document.querySelector("#totalPosts");
const displayedPostsElement = document.querySelector("#displayedPosts");
const uniqueUsersElement = document.querySelector("#uniqueUsers");




let posts = [];

const fetchPosts = async () => {
    try {
        statusMessage.textContent = "Loading posts...";
        postsContainer.innerHTML = "";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        posts = [...data];

        renderPosts(posts);
        populateUserFilter(posts);
        updateStatistics(posts);

        statusMessage.textContent = `Successfully loaded ${posts.length} posts.`;

    } catch (error) {
        console.error("Error fetching posts:", error);

        statusMessage.textContent = "Unable to load posts.";

        postsContainer.innerHTML = `
            <div class="error">
                <strong>Something went wrong.</strong>
                <br>
                ${error.message}
            </div>
        `;
    }
};

const renderPosts = (postList = []) => {
    if (postList.length === 0) {
        postsContainer.innerHTML = `
            <div class="error">
                No posts found.
            </div>
        `;

        displayedPostsElement.textContent = 0;
        return;
    }

    const postCards = postList.map((post) => {
        const { userId, id, title, body } = post;

        return `
            <article class="post-card">
                <div class="post-top">
                    <span class="post-id">
                        Post #${id}
                    </span>

                    <span class="user-id">
                        User ${userId}
                    </span>
                </div>

                <h2>${title}</h2>
                <p>${body}</p>
            </article>
        `;
    });

    postsContainer.innerHTML = postCards.join("");
    displayedPostsElement.textContent = postList.length;
};

const populateUserFilter = (postList) => {
    const userIds = postList.map(({ userId }) => userId);

    const uniqueUserIds = [...new Set(userIds)];

    const userOptions = uniqueUserIds
        .map(
            (userId) =>
                `<option value="${userId}">User ${userId}</option>`
        )
        .join("");

    userFilter.innerHTML = `
        <option value="all">All Users</option>
        ${userOptions}
    `;
};

const filterPosts = () => {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedUser = userFilter.value;
    const selectedSort = sortPosts.value;

    let filteredPosts = [...posts];

    filteredPosts = filteredPosts.filter(({ title, body }) => {
        return (
            title.toLowerCase().includes(searchTerm) ||
            body.toLowerCase().includes(searchTerm)
        );
    });

    if (selectedUser !== "all") {
        filteredPosts = filteredPosts.filter(
            ({ userId }) => userId === Number(selectedUser)
        );
    }

    switch (selectedSort) {
        case "titleAZ":
            filteredPosts.sort(
                (a, b) => a.title.localeCompare(b.title)
            );
            break;

        case "titleZA":
            filteredPosts.sort(
                (a, b) => b.title.localeCompare(a.title)
            );
            break;

        case "idAscending":
            filteredPosts.sort(
                (a, b) => a.id - b.id
            );
            break;

        case "idDescending":
            filteredPosts.sort(
                (a, b) => b.id - a.id
            );
            break;

        default:
            break;
    }

    renderPosts(filteredPosts);
};

const updateStatistics = (postList) => {
    const totalPosts = postList.reduce(
        (total) => total + 1,
        0
    );

    const userIds = postList.map(
        ({ userId }) => userId
    );

    const uniqueUsers = [...new Set(userIds)].length;

    totalPostsElement.textContent = totalPosts;
    uniqueUsersElement.textContent = uniqueUsers;
    displayedPostsElement.textContent = postList.length;
};

searchInput.addEventListener("input", filterPosts);
userFilter.addEventListener("change", filterPosts);
sortPosts.addEventListener("change", filterPosts);
refreshBtn.addEventListener("click", fetchPosts);

fetchPosts();