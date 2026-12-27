require "test_helper"

class TasksControllerTest < ActionDispatch::IntegrationTest
  setup do
    @user = users(:ankit)
    @task = tasks(:practice_problems)
  end

  test "lists only this user's tasks, soonest due first" do
    get user_tasks_url(@user), as: :json

    assert_response :success
    titles = response.parsed_body.map { |task| task["title"] }
    assert_equal [ "Review lecture notes", "Practice problems, chapter 4" ], titles
  end

  test "shows a task" do
    get user_task_url(@user, @task), as: :json

    assert_response :success
    assert_equal @task.title, response.parsed_body["title"]
  end

  test "creates a task" do
    assert_difference("@user.tasks.count", 1) do
      post user_tasks_url(@user), params: { task: { title: "Essay", importance: 2, due_date: "2027-01-05" } }, as: :json
    end

    assert_response :created
    assert_equal "pending", response.parsed_body["status"]
  end

  test "returns errors for an invalid task" do
    assert_no_difference("Task.count") do
      post user_tasks_url(@user), params: { task: { title: "", importance: 9 } }, as: :json
    end

    assert_response :unprocessable_content
    errors = response.parsed_body["errors"]
    assert_includes errors["title"], "can't be blank"
    assert errors.key?("importance")
  end

  test "updates a task" do
    patch user_task_url(@user, @task), params: { task: { status: "done" } }, as: :json

    assert_response :success
    assert_equal "done", @task.reload.status
  end

  test "deletes a task" do
    assert_difference("Task.count", -1) do
      delete user_task_url(@user, @task), as: :json
    end

    assert_response :no_content
  end

  test "cannot reach another user's task" do
    get user_task_url(@user, tasks(:long_run)), as: :json

    assert_response :not_found
  end

  test "unknown user gives 404" do
    get user_tasks_url(user_id: 0), as: :json

    assert_response :not_found
  end
end
