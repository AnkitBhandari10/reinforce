class AddConstraintsToTasksAndUsers < ActiveRecord::Migration[8.1]
  def change
    change_column_default :tasks, :status, from: nil, to: "pending"
    change_column_null :tasks, :status, false, "pending"

    change_column_null :users, :email, false
    add_index :users, :email, unique: true
  end
end
