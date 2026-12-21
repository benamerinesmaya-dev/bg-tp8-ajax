// Global variables
// persons[] stores the parsed JSON answer (Slide 64, Slide 65)
var lignes = 0;
var total_points = 0;
var persons = [];


// Call init() when the page is loaded (data shown without clicking)
// SPA: the page is loaded once, only the data change (Slide 32, Slide 34)
init();

// Function declaration
function init() {
    getPersons();
}


// Button Actualiser: refresh the table without reloading the page
// onclick event attached to the button (Slide 45, Slide 71)
// SPA advantage: fast, no waiting for the user (Slide 35)
function actualiser() {
    getPersons();
}


// AJAX request GET /api/persons
// Step 2: create XMLHttpRequest object (Slide 46, Slide 67, Slide 68)
// open(): initialise the request, method + route (Slide 73)
// onreadystatechange: function called when the answer arrives (Slide 74)
// send(): send the request (Slide 75)
function getPersons() {
    const httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = function () {
        doAfficherPersons(httpRequest);
    };
    httpRequest.send();
}


// Display the answer of the server in the HTML table
// readyState: state of the request (Slide 77)
// status: HTTP status code (Slide 78)
// responseText + JSON.parse: text to array (Slide 79, Slide 62, Slide 63)
// loop on persons[] and insert tr in the table (Slide 65, Slide 80)
function doAfficherPersons(httpRequest) {
    if (httpRequest.readyState !== XMLHttpRequest.DONE) return;
    if (httpRequest.status !== 200) {
        alert('Petit soucis');
        return;
    }

    // Remove old rows. Array.from makes a copy, otherwise rows are skipped
    // DOM (Slide 43)
    const table = document.getElementsByTagName("table")[0];
    for (const row of Array.from(table.getElementsByClassName("row"))) {
        row.remove();
    }
    lignes = 0;
    total_points = 0;

    persons = JSON.parse(httpRequest.responseText);
    for (const person of persons) {
        doInsert(person.id, person.nom, person.prenom, person.points);
    }
    update_summary();
}


// Update the counters and add the row
function doInsert(id, nom, prenom, points) {
    lignes++;
    total_points = total_points + points;
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}


// Draw one row of the table (6 columns)
// Create elements with the DOM (Slide 43, Slide 80)
function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    const classes = ["col_number", "col_text", "col_text", "col_number"];
    [id, nom, prenom, points].forEach(function (valeur, i) {
        const col = document.createElement("td");
        col.innerText = valeur;
        col.setAttribute("class", classes[i]);
        row.append(col);
    });

    // Column 5: checkbox
    const col5 = document.createElement("td");
    const chkbox = document.createElement("input");
    chkbox.type = "checkbox";
    col5.setAttribute("class", "col_chkbox");
    col5.append(chkbox);
    row.append(col5);

    // Column 6: button Edit (onclick event, Slide 71)
    const col6 = document.createElement("td");
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () { editRow(btnEdit); };
    col6.setAttribute("class", "col_edit");
    col6.append(btnEdit);
    row.append(col6);

    table.append(row);
}


// Show the number of rows and the total of points
function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}


// Build the form data to send in POST / PUT
// encodeURIComponent protects characters like & or +
function encoder(nom, prenom, points) {
    return "valNom=" + encodeURIComponent(nom)
         + "&valPrenom=" + encodeURIComponent(prenom)
         + "&valPoints=" + points;
}


// Button Ajouter: insert a person in the database and in the table
// AJAX POST /api/persons (Slide 47, Slide 121)
// Content-Type of the data sent (Slide 57)
// Anonymous function on onreadystatechange (Slide 74)
// Status 201 CREATED (Slide 122)
// The server returns the new id, JSON.parse reads it (Slide 62, Slide 63)
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }

    const httpRequest = new XMLHttpRequest();
    httpRequest.open("POST", "/api/persons");
    httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4 && httpRequest.status === 201) {
            const id = JSON.parse(httpRequest.response)[0]["id"];
            doInsert(id, nom, prenom, points);
            persons.push({id, nom, prenom, points});
        }
    };
    httpRequest.send(encoder(nom, prenom, points));

    elt_nom.value = "";
    elt_prenom.value = "";
    elt_points.value = "";
}


// Button Console Tableau: print persons[] in the console
function consoleTableau() {
    console.log(persons);
}


// Button Supprimer: delete the checked rows (table + database)
// if confirm, while loop, remove()
// deletePerson(id) sends the DELETE request (Slide 121)
function deleteRow() {
    if (!confirm('Voulez-vous vraiment supprimer les lignes ?')) return;

    const table = document.getElementsByTagName("table")[0];
    const rows = table.getElementsByClassName("row");
    let i = 0;
    while (i < rows.length) {
        if (rows[i].childNodes[4].firstChild.checked) {
            total_points = total_points - parseInt(rows[i].childNodes[3].innerText);
            deletePerson(parseInt(rows[i].firstChild.innerText));
            rows[i].remove();
            persons.splice(i, 1);
            i--;
            lignes--;
        }
        i++;
    }
    alert("Ligne(s) supprimée(s) avec succès !");
    update_summary();
}


// AJAX DELETE /api/persons/<id>
// open + send (Slide 73, Slide 75)
// REST: DELETE, route with the id (Slide 120, Slide 121)
function deletePerson(id) {
    const httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/' + id);
    httpRequest.send();
}


// Button Edit of a row: fill the edit form with the values of the row
// Go from the button to its row, then read the columns (DOM, Slide 43)
function editRow(btnEdit) {
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;

    const tr = btnEdit.parentNode.parentNode;
    document.getElementById("form_edit_id").value = tr.childNodes[0].innerText;
    document.getElementById("form_edit_nom").value = tr.childNodes[1].innerText;
    document.getElementById("form_edit_prenom").value = tr.childNodes[2].innerText;
    document.getElementById("form_edit_points").value = tr.childNodes[3].innerText;
}


// Button Annuler: hide the edit form, show the add form
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}


// Button Edit of the edit form: update the person in the database
// AJAX PUT /api/persons/<id> (Slide 120, Slide 121)
// Refresh the table once the answer arrived (Slide 74, Slide 77)
function doEditData() {
    const id = document.getElementById("form_edit_id").value;
    const nom = document.getElementById("form_edit_nom").value;
    const prenom = document.getElementById("form_edit_prenom").value;
    const points = parseInt(document.getElementById("form_edit_points").value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }

    const httpRequest = new XMLHttpRequest();
    httpRequest.open("PUT", "/api/persons/" + id);
    httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4) actualiser();
    };
    httpRequest.send(encoder(nom, prenom, points));

    annulerEdit();
}