// Wait for the document to be fully loaded before running the script
document.addEventListener("DOMContentLoaded", () => {

    // --- 1. Get references to main DOM elements ---
    const categoryList = document.getElementById("category-list");
    const addCategoryBtn = document.getElementById("add-category-btn");
    const totalWeightDisplay = document.getElementById("total-weight-display");
    const finalScoreDisplay = document.getElementById("final-score-display");

    // --- 2. The Main Calculation Function ---
    // This function runs EVERY time a value is changed
    function updateAllCalculations() {
        let totalWeight = 0;
        let finalScore = 0;

        // Get all category rows that currently exist
        const rows = categoryList.querySelectorAll(".category-row");

        rows.forEach(row => {
            // Get the value from each input in this row
            // We use parseFloat to turn the text "20" into the number 20
            // "|| 0" means if the input is empty or invalid, treat it as 0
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
    }

    // --- 3. Function to create a new category row ---
    function createNewCategoryRow() {
        // 1. Create a new div for the row
        const row = document.createElement("div");
        row.className = "category-row"; // Same as <div class="category-row">

        // 2. Set its inner HTML with all the inputs
        // This is the same HTML we had commented out in index.html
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
        const weightInput = row.querySelector(".category-weight");
        const slider = row.querySelector(".category-score-slider");
        const numberInput = row.querySelector(".category-score-number");

        // 4. Add event listeners for this new row
        
        // Remove button
        removeBtn.addEventListener("click", () => {
            row.remove(); // Remove this row from the page
            updateAllCalculations(); // Recalculate everything
        });

        // Sync slider and number input (and recalculate)
        slider.addEventListener("input", () => {
            numberInput.value = slider.value; // Sync number input to slider
            updateAllCalculations(); // Recalculate everything
        });

        numberInput.addEventListener("input", () => {
            slider.value = numberInput.value; // Sync slider to number input
            updateAllCalculations(); // Recalculate everything
        });

        // Also recalculate if the weight changes
        weightInput.addEventListener("input", updateAllCalculations);

        // 5. Add the new row to the page
        categoryList.appendChild(row);
    }

    // --- 4. Set up initial event listeners ---
    
    // When the "+ Add Category" button is clicked, create a new row
    addCategoryBtn.addEventListener("click", createNewCategoryRow);

    // --- 5. Initialize the app ---
    createNewCategoryRow(); // Create one row to start
    updateAllCalculations(); // Run calculations once on load
});