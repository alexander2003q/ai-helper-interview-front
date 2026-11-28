import clsx from "clsx"
import { observer } from "mobx-react-lite"
import { Button } from "../../../../components/Button"
import { Icon } from "../../../../components/Icon"
import { Input } from "../../../../components/Input"
import type { SetupPageStore } from "../../../../store/locals/SetupPageStore"
import "./TopicSelector.scss"

type TopicSelectorProps = {
  store: SetupPageStore
}

export const TopicSelector = observer(({ store }: TopicSelectorProps) => {
  return (
    <fieldset className="topic-selector">
      <div className="form-label-row">
        <legend>Направление</legend>
        <span className={clsx({ "is-limit": store.isTopicLimitReached })}>
          Можно выбрать до 3 направлений
        </span>
      </div>
      <div className="topic-selector__body">
        <div className="topic-selector__pills">
          {store.visibleTopics.map((topic) => {
            const selected = store.topics.includes(topic)
            const canRemove = selected && !store.isPopularTopic(topic)

            return (
              <Button
                variant="ghost"
                type="button"
                key={topic}
                className={clsx({ "is-selected": selected })}
                aria-pressed={selected}
                icon={canRemove ? <Icon name="close" size={14} /> : undefined}
                onClick={() => store.toggleTopic(topic)}
              >
                {topic}
              </Button>
            )
          })}
          <Button
            variant="ghost"
            type="button"
            className="topic-selector__more"
            aria-expanded={store.isTopicListOpen}
            icon={
              <Icon
                name="chevron-down"
                size={15}
                className={clsx({ "is-rotated": store.isTopicListOpen })}
              />
            }
            onClick={store.toggleTopicList}
          >
            Другие темы
          </Button>
        </div>

        {store.isTopicListOpen && (
          <div className="topic-selector__dropdown">
            <label className="topic-selector__search">
              <Icon name="search" size={17} />
              <Input
                variant="bare"
                value={store.topicSearch}
                onChange={(event) => store.setTopicSearch(event.target.value)}
                placeholder="Найти тему"
                autoFocus
              />
            </label>
            <div className="topic-selector__groups">
              {store.filteredTopicGroups.map((group) => (
                <div key={group.title}>
                  <p>{group.title}</p>
                  <div>
                    {group.topics.map((topic) => (
                      <Button
                        variant="ghost"
                        type="button"
                        key={topic}
                        className={clsx({
                          "is-selected": store.topics.includes(topic),
                        })}
                        disabled={
                          !store.topics.includes(topic) &&
                          store.isTopicLimitReached
                        }
                        onClick={() => store.toggleTopic(topic)}
                      >
                        {topic}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
              {store.filteredTopicGroups.length === 0 && (
                <span className="topic-selector__empty">Ничего не найдено</span>
              )}
            </div>
          </div>
        )}
      </div>

      {store.focusTopicGroups.length > 0 && (
        <div className="topic-selector__focus">
          <p className="topic-selector__focus-title">Популярные темы</p>
          <div className="topic-selector__focus-triggers">
            {store.focusTopicGroups.map((group) => {
              const isOpen = store.openFocusDirection === group.direction
              return (
                <Button
                  variant="ghost"
                  type="button"
                  key={group.direction}
                  className={clsx("topic-selector__focus-trigger", {
                    "is-open": isOpen,
                  })}
                  aria-expanded={isOpen}
                  icon={
                    <Icon
                      name="chevron-down"
                      size={15}
                      className={clsx({ "is-rotated": isOpen })}
                    />
                  }
                  onClick={() => store.toggleFocusList(group.direction)}
                >
                  {group.direction}
                  {group.selectedCount > 0 && (
                    <span className="topic-selector__focus-count">
                      {group.selectedCount}
                    </span>
                  )}
                </Button>
              )
            })}
          </div>

          {store.openFocusDirection && (
            <div className="topic-selector__focus-menu">
              <label className="topic-selector__search">
                <Icon name="search" size={17} />
                <Input
                  variant="bare"
                  value={store.focusTopicSearch}
                  onChange={(event) =>
                    store.setFocusTopicSearch(event.target.value)
                  }
                  placeholder={`Найти тему в ${store.openFocusDirection}`}
                  autoFocus
                />
              </label>
              <div className="topic-selector__focus-options">
                {store.filteredFocusTopics.map((topic) => {
                  const selected = store.focusTopics.includes(topic)
                  return (
                    <Button
                      variant="ghost"
                      type="button"
                      key={topic}
                      className={clsx("topic-selector__focus-topic", {
                        "is-selected": selected,
                      })}
                      aria-pressed={selected}
                      onClick={() => store.toggleFocusTopic(topic)}
                    >
                      {topic}
                    </Button>
                  )
                })}
                {store.filteredFocusTopics.length === 0 && (
                  <span className="topic-selector__empty">
                    Ничего не найдено
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </fieldset>
  )
})
