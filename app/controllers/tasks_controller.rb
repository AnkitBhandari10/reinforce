class TasksController < ApplicationController
  before_action :set_user
  before_action :set_task, only: [ :show, :update, :destroy ]

  def index
    render json: @user.tasks.order(:due_date)
  end

  def show
    render json: @task
  end

  def create
    task = @user.tasks.new(task_params)

    if task.save
      render json: task, status: :created
    else
      render json: { errors: task.errors }, status: :unprocessable_content
    end
  end

  def update
    if @task.update(task_params)
      render json: @task
    else
      render json: { errors: @task.errors }, status: :unprocessable_content
    end
  end

  def destroy
    @task.destroy
    head :no_content
  end

  private

  def set_user
    @user = User.find(params[:user_id])
  end

  def set_task
    @task = @user.tasks.find(params[:id])
  end

  def task_params
    params.expect(task: [ :title, :minutes, :importance, :due_date, :times_missed, :status, :goal_id, :event_id ])
  end
end
