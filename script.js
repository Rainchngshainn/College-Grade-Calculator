// Wait for the document to be fully loaded before running the script
document.addEventListener("DOMContentLoaded", () => {

    // --- 0. Saving & loading (localStorage) ---
    // localStorage is a small key → string store that the browser keeps
    // for this page, even after you close the tab. We save ONE key holding
    // all courses, turned into text with JSON.stringify.
    //
    // Shape of the saved data:
    // {
    //   activeId: "c123",
    //   courses: [
    //     { id: "c123", name: "BCH242",
    //       categories: [ { name: "Midterm", weight: 30, score: 80 }, ... ] }
    //   ]
    // }
    const STORAGE_KEY = "gradeCalculator.v1";

    function loadState() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (saved && Array.isArray(saved.courses) && saved.courses.length > 0) {
                return saved;
            }
        } catch (e) {
            // Corrupt or missing data: fall through to a fresh start
        }
        const first = makeCourse("My First Course");
        return { activeId: first.id, courses: [first] };
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn("Could not save to localStorage:", e);
        }
    }

    function makeCourse(name) {
        return {
            id: "c" + Date.now() + Math.floor(Math.random() * 1000),
            name: name,
            categories: [{ name: "", weight: "", score: 80 }]
        };
    }

    function getActiveCourse() {
        return state.courses.find(c => c.id === state.activeId) || state.courses[0];
    }

    let state = loadState();

    // --- 1. Get references to main DOM elements ---
    const categoryList = document.getElementById("category-list");
    const addCategoryBtn = document.getElementById("add-category-btn");
    const totalWeightDisplay = document.getElementById("total-weight-display");
    const finalScoreDisplay = document.getElementById("final-score-display");

    const courseSelect = document.getElementById("course-select");
    const newCourseBtn = document.getElementById("new-course-btn");
    const renameCourseBtn = document.getElementById("rename-course-btn");
    const deleteCourseBtn = document.getElementById("delete-course-btn");

    // --- 2. The Main Calculation Function ---
    // This function runs EVERY time a value is changed
    function updateAllCalculations() {
        let totalWeight = 0;
        let finalScore = 0;

        // We also rebuild the saved list of categories from what's on screen
        const savedCategories = [];

        // Get all category rows that currently exist
        const rows = categoryList.querySelectorAll(".category-row");

        rows.forEach(row => {
            // Get the value from each input in this row
            // We use parseFloat to turn the text "20" into the number 20
            // "|| 0" means if the input is empty or invalid, treat it as 0
            const nameInput = row.querySelector(".category-name");
            const weightInput = row.querySelector(".category-weight");
            const scoreInput = row.querySelector(".category-score-number");
            const contributionSpan = row.querySelector(".category-contribution");

            const weight = parseFloat(weightInput.value) || 0;
            const score = parseFloat(scoreInput.value) || 0;

            // Calculate the contribution for this row
            // (e.g., Weight 20% * Score 85% = 17 points)
            const contribution = (weight / 100) * score;

            // Update this row's contribution display
            contributionSpan.textContent = `Contribution: ${contribution.toFixed(1)}%`;

            // Add to the grand totals
            totalWeight += weight;
            finalScore += contribution;

            // Remember exactly what was typed (raw strings), so reloading
            // shows an empty weight box as empty, not as "0"
            savedCategories.push({
                name: nameInput.value,
                weight: weightInput.value,
                score: scoreInput.value
            });
        });

        // Update the final score display
        finalScoreDisplay.textContent = `${finalScore.toFixed(1)}%`;

        // Update the total weight display and its color
        totalWeightDisplay.textContent = `Total Weight: ${totalWeight.toFixed(0)}%`;

        // Remove old warning/success classes
        totalWeightDisplay.classList.remove("total-weight-success", "total-weight-error", "total-weight-warning");

        // Add the correct class based on the total weight
        if (totalWeight === 100) {
            totalWeightDisplay.classList.add("total-weight-success");
        } else if (totalWeight > 100) {
            totalWeightDisplay.classList.add("total-weight-error");
        } else if (totalWeight > 0) {
            totalWeightDisplay.classList.add("total-weight-warning");
        }
        // If 0, it has no class

        // Save: every change on screen is written to localStorage immediately
        getActiveCourse().categories = savedCategories;
        saveState();
    }

    // --- 3. Function to create a new category row ---
    // "data" is optional: when loading a saved course we pass the saved
    // values in; when the user clicks "+ Add Category" it's undefined.
    function createNewCategoryRow(data) {
        // 1. Create a new div for the row
        const row = document.createElement("div");
        row.className = "category-row"; // Same as <div class="category-row">

        // 2. Set its inner HTML with all the inputs
        row.innerHTML = `
            <input type="text" class="category-name" placeholder="Category Name (e.g., Midterm)">
            <input type="number" class="category-weight" placeholder="Weight (%)" min="0" max="100">
            <input type="range" class="category-score-slider" min="0" max="100" value="80" step="0.5">
            <input type="number" class="category-score-number" min="0" max="100" value="80" step="0.5">
            <span class="category-contribution">Contribution: 0.00%</span>
            <button class="remove-btn">Remove</button>
        `;

        // 3. Get references to the new elements we just created *inside* this row
        const removeBtn = row.querySelector(".remove-btn");
        const nameInput = row.querySelector(".category-name");
        const weightInput = row.querySelector(".category-weight");
        const slider = row.querySelector(".category-score-slider");
        const numberInput = row.querySelector(".category-score-number");

        // Fill in saved values (set via .value, not inside innerHTML, so a
        // name like  Quiz "A" <1>  can't break the HTML)
        if (data) {
            nameInput.value = data.name ?? "";
            weightInput.value = data.weight ?? "";
            const score = (data.score === undefined || data.score === "") ? 80 : data.score;
            numberInput.value = score;
            slider.value = score;
        }

        // 4. Add event listeners for this new row

        // Remove button
        removeBtn.addEventListener("click", () => {
            row.remove(); // Remove this row from the page
            updateAllCalculations(); // Recalculate (and save) everything
        });

        // Sync slider and number input (and recalculate)
        slider.addEventListener("input", () => {
            numberInput.value = slider.value; // Sync number input to slider
            updateAllCalculations();
        });

        numberInput.addEventListener("input", () => {
            slider.value = numberInput.value; // Sync slider to number input
            updateAllCalculations();
        });

        // Recalculate if the weight changes; save if the name changes
        weightInput.addEventListener("input", updateAllCalculations);
        nameInput.addEventListener("input", updateAllCalculations);

        // 5. Add the new row to the page
        categoryList.appendChild(row);
    }

    // --- 4. Course switching ---

    // Rebuild the dropdown from the list of courses
    function renderCourseSelect() {
        courseSelect.innerHTML = "";
        state.courses.forEach(course => {
            const option = document.createElement("option");
            option.value = course.id;
            option.textContent = course.name;
            courseSelect.appendChild(option);
        });
        courseSelect.value = state.activeId;
    }

    // Clear the rows on screen and draw the active course's saved rows
    function loadActiveCourse() {
        const course = getActiveCourse();
        state.activeId = course.id;
        categoryList.innerHTML = "";
        course.categories.forEach(cat => createNewCategoryRow(cat));
        if (course.categories.length === 0) {
            createNewCategoryRow();
        }
        updateAllCalculations();
    }

    courseSelect.addEventListener("change", () => {
        state.activeId = courseSelect.value;
        saveState();
        loadActiveCourse();
    });

    newCourseBtn.addEventListener("click", () => {
        const name = prompt("Course name (e.g., BCH242):");
        if (!name || !name.trim()) return;
        const course = makeCourse(name.trim());
        state.courses.push(course);
        state.activeId = course.id;
        renderCourseSelect();
        loadActiveCourse();
    });

    renameCourseBtn.addEventListener("click", () => {
        const course = getActiveCourse();
        const name = prompt("Rename course:", course.name);
        if (!name || !name.trim()) return;
        course.name = name.trim();
        saveState();
        renderCourseSelect();
    });

    deleteCourseBtn.addEventListener("click", () => {
        const course = getActiveCourse();
        if (!confirm(`Delete "${course.name}" and all its saved grades?`)) return;
        state.courses = state.courses.filter(c => c.id !== course.id);
        if (state.courses.length === 0) {
            state.courses.push(makeCourse("My First Course"));
        }
        state.activeId = state.courses[0].id;
        renderCourseSelect();
        loadActiveCourse();
    });

    // --- 5. Set up initial event listeners ---

    // When the "+ Add Category" button is clicked, create a new row
    addCategoryBtn.addEventListener("click", () => {
        createNewCategoryRow();
        updateAllCalculations();
    });

    // --- 6. Initialize the app ---
    renderCourseSelect(); // Fill the dropdown with saved courses
    loadActiveCourse();   // Draw the last course you had open
});
