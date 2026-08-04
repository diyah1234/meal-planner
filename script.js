const list = document.getElementById("list");
const button = document.getElementById("addButton");
const item = document.getElementById("newItem");
const exportButton = document.getElementById("exportButton");
const importButton = document.getElementById("importButton");
const importFile = document.getElementById("importFile");
// Load meals from Local Storage
let meals = JSON.parse(localStorage.getItem("meals")) || [];

// Display meals when page loads
renderMeals();

// Add new meal
button.addEventListener("click", () => {

    const name = item.value.trim();

    if (name === "")
        return;

    meals.push({
        name: name,
        lastCooked: 0
    });

    saveMeals();
    renderMeals();

    item.value = "";
});

// Save to Local Storage
function saveMeals() {
    localStorage.setItem("meals", JSON.stringify(meals));
}

// Display meals
function renderMeals() {

    list.innerHTML = "";

    // Least recently cooked at top, most recently cooked at bottom
    meals.sort((a, b) => a.lastCooked - b.lastCooked);

    meals.forEach((meal, index) => {

        const li = document.createElement("li");

        const mealInfo = document.createElement("span");

        const mealName = document.createElement("div");
        mealName.textContent = meal.name;
        mealName.className = "meal-name";

        const mealDate = document.createElement("div");

        if (meal.lastCooked === 0) {
            mealDate.textContent = "Never cooked";
        } else {
            mealDate.textContent = "Last cooked: " +
            new Date(meal.lastCooked).toLocaleDateString("en-GB");
        }

        mealDate.className = "meal-date";

        mealInfo.appendChild(mealName);
        mealInfo.appendChild(mealDate);

        // Cooked button
        const cookButton = document.createElement("button");
        cookButton.textContent = "Cooked";

        cookButton.addEventListener("click", () => {

            meal.lastCooked = Date.now();

            saveMeals();
            renderMeals();

        });


        li.appendChild(mealInfo);
        li.appendChild(cookButton);
        list.appendChild(li);

    });

}
exportButton.addEventListener("click", () => {

    const data = JSON.stringify(meals, null, 2);

    const blob = new Blob([data], { type: "application/json" });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    const today = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

    a.href = url;
    a.download = `meal-backup-${today}.json`;

    a.click();

    URL.revokeObjectURL(url);

});
importButton.addEventListener("click", () => {

    importFile.click();

});
importFile.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (!file)
        return;

    const reader = new FileReader();

    reader.onload = function(e) {

        try {

            meals = JSON.parse(e.target.result);

            saveMeals();

            renderMeals();

            alert("Meals imported successfully!");

        }
        catch {

            alert("Invalid backup file.");

        }

    };

    reader.readAsText(file);

});