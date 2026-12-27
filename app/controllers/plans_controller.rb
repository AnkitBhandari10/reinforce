class PlansController < ApplicationController
  def show
    user = User.find(params[:user_id])
    render json: PlanBuilder.for(user)
  end
end
