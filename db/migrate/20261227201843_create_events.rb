class CreateEvents < ActiveRecord::Migration[8.1]
  def change
    create_table :events do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title
      t.string :kind
      t.datetime :starts_at
      t.datetime :ends_at

      t.timestamps
    end
  end
end
