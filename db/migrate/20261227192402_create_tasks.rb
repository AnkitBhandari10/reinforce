class CreateTasks < ActiveRecord::Migration[8.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false
      t.integer :importance, null: false
      t.date :due_date, null: false
      t.integer :times_missed, null: false, default: 0

      t.timestamps
    end
  end
end
