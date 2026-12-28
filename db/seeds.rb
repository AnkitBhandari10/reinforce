# Demo data for the live site. Safe to run more than once.
user = User.find_or_create_by!(email: "demo@example.com")

if user.tasks.none?
  today = Date.current

  user.tasks.create!([
    { title: "Finish lab report", importance: 4, minutes: 60, due_date: today + 1 },
    { title: "Study for calculus midterm", importance: 5, minutes: 90, due_date: today + 5 },
    { title: "Go for a run", importance: 3, minutes: 30, due_date: today + 3 },
    { title: "Read chapter 6", importance: 2, minutes: 45, due_date: today + 6 },
    { title: "Plan weekend trip", importance: 1, minutes: 60, due_date: today + 10 }
  ])
end
