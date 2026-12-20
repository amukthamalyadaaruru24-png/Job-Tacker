import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from db import get_db_connection

app = Flask(__name__)
CORS(app)


# HOME API
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Job Portal Backend is Running!"
    })


# GET ALL JOBS
@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                j.job_id,
                j.job_title,
                j.job_description,
                j.job_type,
                j.location,
                j.salary,
                j.company_id,
                c.company_name
            FROM jobs j
            LEFT JOIN companies c
            ON j.company_id = c.company_id
        """)

        return jsonify(cursor.fetchall())

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# GET ALL STUDENTS
@app.route("/api/students", methods=["GET"])
def get_students():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                student_id,
                name,
                email,
                college,
                department,
                graduation_year
            FROM students
        """)

        return jsonify(cursor.fetchall())

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# GET ALL COMPANIES
@app.route("/api/companies", methods=["GET"])
def get_companies():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                company_id,
                company_name,
                email,
                website,
                location
            FROM companies
        """)

        return jsonify(cursor.fetchall())

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# APPLY FOR A JOB - POST
@app.route("/api/applications", methods=["POST"])
def apply_job():
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Valid JSON required"}), 400

        student_id = data.get("student_id")
        job_id = data.get("job_id")

        if type(student_id) is not int or student_id <= 0:
            return jsonify({"error": "Invalid student ID"}), 400

        if type(job_id) is not int or job_id <= 0:
            return jsonify({"error": "Invalid job ID"}), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True, buffered=True)

        cursor.execute(
            "SELECT student_id FROM students WHERE student_id = %s",
            (student_id,)
        )

        if not cursor.fetchone():
            return jsonify({"error": "Student not found"}), 404

        cursor.execute(
            "SELECT job_id FROM jobs WHERE job_id = %s",
            (job_id,)
        )

        if not cursor.fetchone():
            return jsonify({"error": "Job not found"}), 404

        cursor.execute("""
            SELECT application_id
            FROM applications
            WHERE student_id = %s AND job_id = %s
            LIMIT 1
        """, (student_id, job_id))

        if cursor.fetchone():
            return jsonify({
                "message": "You have already applied for this job"
            }), 409

        cursor.execute("""
            INSERT INTO applications
            (student_id, job_id, application_date, status)
            VALUES (%s, %s, CURDATE(), 'Applied')
        """, (student_id, job_id))

        connection.commit()

        return jsonify({
            "message": "Application submitted successfully!",
            "application_id": cursor.lastrowid,
            "student_id": student_id,
            "job_id": job_id,
            "status": "Applied"
        }), 201

    except Exception as e:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# GET STUDENT APPLICATIONS
@app.route("/api/applications", methods=["GET"])
def get_applications():
    connection = None
    cursor = None

    try:
        student_id = request.args.get("student_id")

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                a.application_id,
                a.student_id,
                a.job_id,
                a.application_date,
                a.status,
                j.job_title,
                j.job_type,
                j.location,
                j.salary,
                c.company_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            LEFT JOIN companies c ON j.company_id = c.company_id
        """

        if student_id:
            query += " WHERE a.student_id = %s"
            cursor.execute(query, (student_id,))
        else:
            cursor.execute(query)

        return jsonify(cursor.fetchall())

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# UPDATE APPLICATION - PUT
@app.route("/api/applications/<int:application_id>", methods=["PUT"])
def update_application(application_id):
    connection = None
    cursor = None

    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Valid JSON required"}), 400

        status = data.get("status")

        allowed_statuses = [
            "Applied",
            "Interview",
            "Offer",
            "Rejected"
        ]

        if status not in allowed_statuses:
            return jsonify({"error": "Invalid application status"}), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE applications
            SET status = %s
            WHERE application_id = %s
        """, (status, application_id))

        if cursor.rowcount == 0:
            cursor.execute("""
                SELECT application_id
                FROM applications
                WHERE application_id = %s
            """, (application_id,))

            if not cursor.fetchone():
                return jsonify({"error": "Application not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Application updated successfully!",
            "application_id": application_id,
            "status": status
        }), 200

    except Exception as e:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# DELETE APPLICATION - DELETE
@app.route("/api/applications/<int:application_id>", methods=["DELETE"])
def delete_application(application_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM applications
            WHERE application_id = %s
        """, (application_id,))

        if cursor.rowcount == 0:
            return jsonify({"error": "Application not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Application deleted successfully!",
            "application_id": application_id
        }), 200

    except Exception as e:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)