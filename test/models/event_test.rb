require "test_helper"

class EventTest < ActiveSupport::TestCase
  setup do
    @event = events(:calculus_exam)
  end

  test "requires a title and start time" do
    @event.title = ""
    @event.starts_at = nil
    assert_not @event.valid?
    assert_includes @event.errors[:title], "can't be blank"
    assert_includes @event.errors[:starts_at], "can't be blank"
  end

  test "must end after it starts" do
    @event.ends_at = @event.starts_at - 1.hour
    assert_not @event.valid?
    assert_includes @event.errors[:ends_at], "must be after the start time"
  end

  test "end time is optional" do
    @event.ends_at = nil
    assert @event.valid?
  end
end
