require "test_helper"

class PlansControllerTest < ActionDispatch::IntegrationTest
  test "returns the user's pending tasks in plan order" do
    user = users(:ankit)
    user.tasks.create!(title: "Essay", importance: 5, due_date: Date.current + 1)

    get user_plan_url(user), as: :json

    assert_response :success
    titles = response.parsed_body.map { |task| task["title"] }
    assert_equal [ "Essay", "Practice problems, chapter 4" ], titles
  end
end
