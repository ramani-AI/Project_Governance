import os

base = "backend"

structure = {
    "app": {
        "": ["__init__.py", "main.py", "config.py"],
        "core": ["__init__.py", "security.py", "db.py", "middleware.py"],
        "models": ["__init__.py", "user.py", "employee.py", "department.py", "project.py", "assignment.py"],
        "schemas": ["__init__.py", "user.py", "employee.py", "department.py", "project.py", "assignment.py"],
        "routes": ["__init__.py", "auth.py", "users.py", "employees.py", "departments.py", "projects.py", "assignments.py"],
        "crud": ["__init__.py", "user.py", "employee.py", "department.py", "project.py", "assignment.py"],
        "utils": ["__init__.py", "email.py"],
    },
    "": ["requirements.txt", ".env", "run.py"],
}

# Create directories and files
for folder, content in structure.items():
    if isinstance(content, dict):
        # app subfolders
        for subfolder, files in content.items():
            folder_path = os.path.join(base, folder, subfolder)
            os.makedirs(folder_path, exist_ok=True)
            for file in files:
                open(os.path.join(folder_path, file), "w").close()
    else:
        # top-level files
        for file in content:
            open(os.path.join(base, file), "w").close()

print("Backend folder structure created successfully!")
