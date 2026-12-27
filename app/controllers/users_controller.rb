class UsersController < ApplicationController
  def create
    user = User.new(params.expect(user: [ :email ]))

    if user.save
      render json: user, status: :created
    else
      render json: { errors: user.errors }, status: :unprocessable_content
    end
  end

  def show
    render json: User.find(params[:id])
  end
end
