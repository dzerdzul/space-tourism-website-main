"use strict"

const header = document.querySelector(".header");
const openMenu = document.querySelector(".button_theme_main-nav");
const mainNavigation = document.querySelector(".navigation[aria-label='main menu']");
const navigationLinks = mainNavigation.querySelectorAll(".nav-link");
const noScrollBody = document.querySelector("body");

//button for open mobile menu
openMenu.addEventListener("click", () => {
    if (mainNavigation.getAttribute("data-visible") === "false") {
        mainNavigation.setAttribute("data-visible", "true");
        openMenu.setAttribute("aria-expanded", "true");
        noScrollBody.style.overflowY = "hidden";
    } else {
        mainNavigation.setAttribute("data-visible", "false");
        openMenu.setAttribute("aria-expanded", "false");
        noScrollBody.style.overflowY = "initial";
    }
})

mainNavigation.addEventListener("click", (event) => {
    let clickElement = event.target;
    if (clickElement.classList.contains("nav-link")) {
        navigationLinks.forEach(el => {
            el.classList.remove("link-active");
            el.removeAttribute("aria-current");
        })
        clickElement.classList.add("link-active");
        clickElement.setAttribute("aria-current", "page");
    }
})

document.addEventListener("keyup", (event) => {
    if (event.key === "Escape") {
        if (mainNavigation.getAttribute("data-visible") === "true") {
            mainNavigation.setAttribute("data-visible", "false");
            openMenu.setAttribute("aria-expanded", "false");
            noScrollBody.style.overflowY = "initial";
            openMenu.focus();
        }
    }

    if (mainNavigation.getAttribute("data-visible") === "true") {
        if (!event.target.classList.contains("nav-item") && !event.target.classList.contains("button_theme_main-nav")) {
            mainNavigation.setAttribute("data-visible", "false");
            openMenu.setAttribute("aria-expanded", "false");
            noScrollBody.style.overflowY = "initial";
        }
    }
})


//tabs----------------------

const tabList = document.querySelector('[role="tablist"]');
if (tabList) {
    const tabs = tabList.querySelectorAll(':scope > [role="tab"]');

// Add a click event handler to each tab
    tabs.forEach((tab) => {
        tab.addEventListener("click", changeTabs);
    });

// Enable arrow navigation between tabs in the tab list
    let tabFocus = 0;

    tabList.addEventListener("keydown", (e) => {
        // Move right
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            tabs[tabFocus].setAttribute("tabindex", -1);
            if (e.key === "ArrowRight") {
                tabFocus++;
                // If we're at the end, go to the start
                if (tabFocus >= tabs.length) {
                    tabFocus = 0;
                }
                // Move left
            } else if (e.key === "ArrowLeft") {
                tabFocus--;
                // If we're at the start, move to the end
                if (tabFocus < 0) {
                    tabFocus = tabs.length - 1;
                }
            }

            tabs[tabFocus].setAttribute("tabindex", 0);
            tabs[tabFocus].focus();
        }
    });

    function changeTabs(e) {
        const targetTab = e.currentTarget;
        const tabList = targetTab.parentNode;
        const tabGroup = tabList.parentNode;

        // Remove all current selected tabs
        tabList
            .querySelectorAll(':scope > [aria-selected="true"]')
            .forEach((t) => t.setAttribute("aria-selected", false));

        // Set this tab as selected
        targetTab.setAttribute("aria-selected", true);

        // Hide all tab panels
        tabGroup
            .querySelectorAll(':scope > [role="tabpanel"]')
            .forEach((p) => p.setAttribute("hidden", true));

        // Show the selected panel
        tabGroup
            .querySelector(`#${targetTab.getAttribute("aria-controls")}`)
            .removeAttribute("hidden");
        populateContent(targetTab, tabList, tabGroup);
    }

    async function populateContent(tab, tabList, tabGroup) {
        const data = await getJsonData();
        const tabPanel = tabGroup.querySelector(':scope > [role="tabpanel"]');
        const picture = document.querySelectorAll(".picture");
        const contentH2 = tabPanel.querySelector('.content__h2');
        const contentDescription = tabPanel.querySelector('.content__description');
        const avgDistance = tabPanel.querySelector('.avg__distance');
        const avgTravel = tabPanel.querySelector('.avg__travel');

        tabPanel.setAttribute("aria-labelledby", tab.getAttribute("id"));
        const tagData = tabPanel.getAttribute("data-name");
        const objectPage = data[tagData];
        objectPage.forEach(objectContent => {
            if (objectContent.name === tab.textContent.trim()) {
                if (tagData === "destinations") destinations(objectContent, contentH2, contentDescription, avgDistance, avgTravel, picture);
                else if (tagData === "crew") crew(objectContent, contentH2, contentDescription, picture);
            } else {
                const name = tab.querySelector(".sr-only")?.textContent;
                if (objectContent.name === name) {
                    technology(objectContent, contentH2, contentDescription,  picture);
                }
            }
        })
    }
}

function destinations(objectContent, contentH2, contentDescription, avgDistance, avgTravel, picture) {
    contentH2.textContent = objectContent.name;
    contentDescription.textContent = objectContent.description;
    avgDistance.textContent = objectContent.distance;
    avgTravel.textContent = objectContent.travel;
    picture.forEach(picture => {
        picture.querySelector(':scope > source').srcset = objectContent.images.webp;
        picture.querySelector(':scope > img').src = objectContent.images.png;
        picture.querySelector(':scope > img').alt = objectContent.name;
    })
}

function crew(objectContent, contentH2, contentDescription, picture) {
    let span = `<span class="${contentH2.querySelector('span').getAttribute("class")}">${objectContent.role}</span>`;
    contentH2.innerHTML = span + objectContent.name;
    contentDescription.textContent = objectContent.bio;
    picture.forEach(picture => {
        picture.querySelector(':scope > source').srcset = objectContent.images.webp;
        picture.querySelector(':scope > img').src = objectContent.images.png;
        picture.querySelector(':scope > img').alt = objectContent.name;
    })
}

function technology(objectContent, contentH2, contentDescription, picture) {
    contentH2.querySelector('.h2__technology').textContent = objectContent.name;
    contentDescription.textContent = objectContent.description;
    picture.forEach(picture => {
        picture.querySelector(':scope > img').src = objectContent.images.portrait;
        picture.querySelector(':scope > img').alt = objectContent.name;
    })
}

//tabs----------------------
async function getJsonData() {
    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();

    } catch (error) {
        console.error('Error fetching JSON:', error);
    }
}