import {
  actionBound,
  computed,
  makeObservable,
  observable,
  runInAction,
} from "mobx"
import { API_URL } from "../../../config/api/apiUrl"
import { ENDPOINTS } from "../../../config/api"
import type {
  CodeAttemptServer,
  CodeSolutionClient,
  CodeTaskClient,
  CodeTestResultClient,
} from "../../../entities/questionnaire"
import type { RootStoreType } from "../../globals/root"
import type { ILocalStore } from "../../interfaces"
import type { ApiRequest } from "../../models/ApiRequest"

export type CodeTestState = "idle" | "failed" | "success"

type QuestionnairePageStoreOptions = {
  rootStore: RootStoreType
}

export class QuestionnairePageStore implements ILocalStore {
  private readonly _rootStore: QuestionnairePageStoreOptions["rootStore"]
  private readonly _requests: {
    check: ApiRequest<CodeAttemptServer, { code: string }>
  }

  taskIndex = 0
  selectedAnswerId: string | null = null
  isChecked = false
  isConditionsOpen = false
  code = ""
  codeAttempt = 1
  attemptsLeft: number | null = null
  revealedCodeHints = 0
  codeTestState: CodeTestState = "idle"
  codeResults: CodeTestResultClient[] = []
  revealedSolution: CodeSolutionClient | null = null
  codeCheckError: string | null = null

  constructor({ rootStore }: QuestionnairePageStoreOptions) {
    this._rootStore = rootStore
    this._requests = {
      check: this._rootStore.apiStore.createExtendedRequest<
        CodeAttemptServer,
        { code: string }
      >({
        ...ENDPOINTS.questionnaires.create,
      }),
    }
    this.resetTaskState()

    makeObservable(this, {
      taskIndex: observable,
      selectedAnswerId: observable,
      isChecked: observable,
      isConditionsOpen: observable,
      code: observable,
      codeAttempt: observable,
      attemptsLeft: observable,
      revealedCodeHints: observable,
      codeTestState: observable,
      codeResults: observable,
      revealedSolution: observable,
      codeCheckError: observable,
      questionnaire: computed,
      currentTask: computed,
      currentQuestion: computed,
      currentCodeTask: computed,
      currentNumber: computed,
      totalTasks: computed,
      hintsEnabled: computed,
      hintsPerTask: computed,
      codeHintsLeft: computed,
      maxAttempts: computed,
      isChecking: computed,
      attemptsEnded: computed,
      isLastTask: computed,
      selectAnswer: actionBound,
      checkAnswer: actionBound,
      toggleConditions: actionBound,
      nextTask: actionBound,
      setCode: actionBound,
      showCodeHint: actionBound,
      runCodeTests: actionBound,
      destroy: actionBound,
    })
  }

  get questionnaire() {
    return this._rootStore.trainingSessionStore.questionnaire
  }

  get currentTask() {
    return this.questionnaire?.tasks[this.taskIndex] ?? null
  }

  get currentQuestion() {
    return this.currentTask?.kind === "question" ? this.currentTask : null
  }

  get currentCodeTask(): CodeTaskClient | null {
    return this.currentTask?.kind === "code" ? this.currentTask : null
  }

  get currentNumber() {
    return this.taskIndex + 1
  }

  get totalTasks() {
    return this.questionnaire?.tasks.length ?? 0
  }

  get hintsEnabled() {
    const hints =
      this.questionnaire?.hints ??
      this._rootStore.trainingSessionStore.request?.trainingConfig.hints
    return Boolean(hints?.enabled)
  }

  get hintsPerTask() {
    if (!this.hintsEnabled) return 0
    return (
      this.questionnaire?.hints?.perTask ??
      this._rootStore.trainingSessionStore.request?.trainingConfig.hints
        .perTask ??
      0
    )
  }

  get codeHintsLeft() {
    const availableHints = Math.min(
      this.hintsPerTask,
      this.currentCodeTask?.hints.length ?? 0,
    )
    return Math.max(availableHints - this.revealedCodeHints, 0)
  }

  get maxAttempts() {
    return (
      this.questionnaire?.attemptsPerTask ??
      this._rootStore.trainingSessionStore.request?.trainingConfig
        .attemptsPerTask ??
      1
    )
  }

  get isChecking() {
    return this._requests.check.isLoading
  }

  get attemptsEnded() {
    return this.codeTestState === "failed" && this.attemptsLeft === 0
  }

  get isLastTask() {
    return this.taskIndex === this.totalTasks - 1
  }

  selectAnswer(answerId: string) {
    if (!this.isChecked) this.selectedAnswerId = answerId
  }

  checkAnswer() {
    if (this.selectedAnswerId) this.isChecked = true
  }

  toggleConditions() {
    this.isConditionsOpen = !this.isConditionsOpen
  }

  nextTask() {
    if (this.isLastTask) return false

    this.taskIndex += 1
    this.resetTaskState()
    return true
  }

  setCode(code: string) {
    if (
      this.codeTestState === "success" ||
      this.attemptsEnded ||
      this.isChecking
    )
      return
    this.code = code
    this.codeTestState = "idle"
    this.codeResults = []
    this.codeCheckError = null
  }

  showCodeHint() {
    if (!this.hintsEnabled || this.codeHintsLeft <= 0) {
      return
    }

    this.revealedCodeHints += 1
  }

  async runCodeTests() {
    if (
      this.codeTestState === "success" ||
      this.attemptsEnded ||
      this.isChecking
    )
      return

    const task = this.currentCodeTask
    const questionnaire = this.questionnaire
    if (!task || !questionnaire) return

    this.codeCheckError = null
    const response = await this._requests.check.call({
      url: `${API_URL}/api/v1/questionnaires/${questionnaire.id}/tasks/${task.id}/attempts`,
      data: { code: this.code },
    })
    if (response.isCancelled) return

    if (response.isError) {
      runInAction(() => {
        this.codeCheckError =
          response.error.status === 409
            ? "Попытки для этой задачи закончились."
            : "Не удалось запустить тесты. Попробуйте ещё раз."
      })
      return
    }

    const attempt = response.data
    runInAction(() => {
      this.codeResults = attempt.results.map((result) => ({ ...result }))
      this.attemptsLeft = attempt.attemptsLeft
      this.codeTestState = attempt.passed ? "success" : "failed"
      this.codeAttempt =
        attempt.passed || attempt.attemptsLeft === 0
          ? attempt.attempt
          : attempt.attempt + 1
      this.revealedSolution = attempt.solution ? { ...attempt.solution } : null
    })
  }

  private resetTaskState() {
    this.selectedAnswerId = null
    this.isChecked = false
    this.isConditionsOpen = false
    this.codeAttempt = 1
    this.attemptsLeft = null
    this.revealedCodeHints = 0
    this.codeTestState = "idle"
    this.codeResults = []
    this.revealedSolution = null
    this.codeCheckError = null
    this.code = this.currentCodeTask?.starterCode ?? ""
  }

  destroy() {
    this._requests.check.destroy()
  }
}
