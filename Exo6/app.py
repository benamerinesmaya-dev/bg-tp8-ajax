import os


# Import Flask and the tools to receive a request and send a response (Slide 7, Slide 53)
# make_response / jsonify: send raw data in JSON with an HTTP status (Slide 57, Slide 122)
from flask import Flask, request, jsonify, make_response, render_template

# Import the MySQL connector to link Flask with the database (Slide 7)
from flaskext.mysql import MySQL


# Create the web server and connect it to MySQL (db_persons)
# Server / SGBD MySQL (Slide 6)
# connector flask_mysql (Slide 7)
app = Flask(__name__)
app.config["MYSQL_DATABASE_HOST"] = "localhost"
app.config["MYSQL_DATABASE_PORT"] = 3306
app.config["MYSQL_DATABASE_USER"] = "root"
app.config["MYSQL_DATABASE_PASSWORD"] = "pass_root"
app.config["MYSQL_DATABASE_DB"] = "db_persons"

mysql = MySQL()
mysql.init_app(app)


# Return the only HTML page of the application (SPA)
# Route declaration (Slide 9)
# Single Page Application: one page, the rest is AJAX (Slide 32, Slide 34)
# Server sends the template once (Slide 38)
@app.route('/')
def index():
    return render_template('index.html')


# Endpoint CONSULTATION: read all persons (SELECT)
# REST rule 1: route named after the resource, plural (Slide 120)
# REST rule 2: GET for SELECT (Slide 121)
# REST rule 3: answer 200 OK (Slide 122)
# Good practice: route starts with /api (Slide 123)
# SQL SELECT done in app.py (Slide 10)
# Raw data in JSON, Content-Type application/json (Slide 57, Slide 99, Slide 100)
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("SELECT id, nom, prenom, points from person")

    # Build a list of dictionaries (one per row) from the rows
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    return make_response(jsonify(json_data), 200)


# Endpoint INSERTION: add a person (INSERT)
# REST rule 2: POST for INSERT (Slide 121)
# REST rule 3: answer 201 CREATED (Slide 122)
# SQL INSERT done in app.py (Slide 15)
# The new id is sent back so the browser can display the row (Slide 65)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Read the form data sent in the body of the POST request (Slide 14)
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    conn = mysql.connect()
    cursor = conn.cursor()

    # New id = max id + 1 ("or 0" if the table is empty)
    cursor.execute("SELECT max(id) from person")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str((max_ID or 0) + 1)

    req = "INSERT INTO person VALUES("+new_ID+', "'+nom+'", "'+prenom+'",'+points+')'
    cursor.execute(req)
    conn.commit()
    cursor.close()

    json_data = [{'id': int(new_ID)}]
    return make_response(jsonify(json_data), 201)


# Endpoint MISE A JOUR: modify a person (UPDATE)
# REST rule 1: /api/persons/<id>, the id targets one row (Slide 120)
# REST rule 2: PUT for UPDATE (Slide 121)
# REST rule 3: answer 200 OK (Slide 122)
# Route argument <id> (Slide 127, Slide 128)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("UPDATE person set "
                   ' nom="'+nom+'"'
                   ', prenom="'+prenom+'"'
                   ', points='+points+
                   ' where id='+id)
    conn.commit()
    cursor.close()
    return make_response("Record updated", 200)


# Endpoint SUPPRESSION: delete a person (DELETE)
# REST rule 1: /api/persons/<id> (Slide 120)
# REST rule 2: DELETE for DELETE (Slide 121)
# REST rule 3: answer 204 No Content (Slide 122)
# Route argument <id> (Slide 127, Slide 128)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM person where id="+id)
    conn.commit()
    cursor.close()
    return make_response("Record deleted", 204)


# Main program
# Main entry
# Run the server on port 5000
if __name__ == "__main__":
    app.run(port=5000, debug=True)