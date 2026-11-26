from app import demo_api


def test_demo_employee_picker_returns_ten_active_rows_and_filters(monkeypatch):
    rows = [
        {
            "Emp_id": index,
            "emp_name": f"Employee {index}",
            "designation": "Operations Executive",
            "emp_status": "Inactive" if index == 12 else "Active",
        }
        for index in range(1, 13)
    ]
    monkeypatch.setattr(demo_api, "_fetch_table", lambda *_args, **_kwargs: rows)

    initial = demo_api.list_demo_employees(search="", limit=10)
    assert len(initial["employees"]) == 10
    assert initial["total_matches"] == 11
    assert all("email" not in row for row in initial["employees"])

    filtered = demo_api.list_demo_employees(search="Employee 11", limit=10)
    assert filtered["employees"] == [{
        "employee_id": 11,
        "name": "Employee 11",
        "designation": "Operations Executive",
    }]
