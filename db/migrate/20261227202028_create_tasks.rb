class CreateTasks < ActiveRecord::Migration[8.1]
  def change
    create_table :tasks do |t|
      t.references :user, null: false, foreign_key: true
      t.references :goal, foreign_key: true
      t.references :event, foreign_key: true
      t.string :title, null: false
      t.integer :minutes
      t.integer :importance, null: false
      t.date :due_date, null: false
      t.integer :times_missed, null: false, default: 0
      t.string :status

      t.timestamps
    end
  end
end
