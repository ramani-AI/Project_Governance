import pyodbc

# Test connection
conn_str = (
    "DRIVER={ODBC Driver 17 for SQL Server};"
    "SERVER=173.249.11.82,1433;"
    "DATABASE=ProjectGovDB;"
    "UID=alpago;"
    "PWD=Admin@alpago"
)

try:
    conn = pyodbc.connect(conn_str, timeout=5)
    print("✅ Connection successful!")
    conn.close()
except Exception as e:
    print(f"❌ Connection failed: {e}")
