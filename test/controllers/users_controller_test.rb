require "test_helper"

class UsersControllerTest < ActionDispatch::IntegrationTest
  test "creates a user" do
    assert_difference("User.count", 1) do
      post users_url, params: { user: { email: "new@example.com" } }, as: :json
    end

    assert_response :created
  end

  test "rejects a duplicate email" do
    post users_url, params: { user: { email: "ankit@example.com" } }, as: :json

    assert_response :unprocessable_content
    assert_includes response.parsed_body["errors"]["email"], "has already been taken"
  end

  test "shows a user" do
    get user_url(users(:ankit)), as: :json

    assert_response :success
    assert_equal "ankit@example.com", response.parsed_body["email"]
  end
end
