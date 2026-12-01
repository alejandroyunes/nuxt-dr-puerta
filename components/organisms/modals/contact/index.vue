<script lang="ts" setup>
import { computed, nextTick, ref } from 'vue'
import { reset } from '@formkit/core'
import type { AxiosError } from 'axios'
import Loading from '~/components/atoms/loading/loading-icon/index.vue'
import CrossSvg from '~/components/icons/CrossSvg.vue'

import Button from '~/components/atoms/buttons/fill/index.vue'
import { formPost } from '~/utils/apis/FormPostMethod'
import type { FormModel } from '~/utils/models/FormModel'
import TurnstileWidget from '~/components/atoms/turnstile/index.vue'

const name = ref()
const phone = ref('')
const message = ref()
const preferredDate = ref('')
const isDatePickerOpen = ref(false)
const datePickerTrigger = ref<HTMLButtonElement | null>(null)
const datePickerDialog = ref<HTMLElement | null>(null)
const { locale } = useI18n()
const turnstileToken = ref('')
const { public: publicConfig } = useRuntimeConfig()
const turnstileSiteKey = publicConfig.turnstileSiteKey

type CalendarDay = {
  day: number
  value: string
  isToday: boolean
  isSelected: boolean
}

const formatDateValue = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const todayValue = formatDateValue(new Date())
const currentDate = new Date()
const displayedMonth = ref(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))

const monthLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric' }).format(displayedMonth.value)
)

const preferredDateLabel = computed(() => {
  if (!preferredDate.value) return ''

  const [year, month, day] = preferredDate.value.split('-').map(Number)
  return new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, day))
})

const weekdayLabels = computed(() => {
  const formatter = new Intl.DateTimeFormat(locale.value, { weekday: 'short' })
  return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(2024, 0, index + 1)))
})

const calendarDays = computed(() => {
  const year = displayedMonth.value.getFullYear()
  const month = displayedMonth.value.getMonth()
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days: (CalendarDay | null)[] = Array.from({ length: firstDayOffset }, () => null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    const value = formatDateValue(new Date(year, month, day))
    days.push({
      day,
      value,
      isToday: value === todayValue,
      isSelected: value === preferredDate.value
    })
  }

  return days
})

const changeCalendarMonth = (amount: number) => {
  displayedMonth.value = new Date(
    displayedMonth.value.getFullYear(),
    displayedMonth.value.getMonth() + amount,
    1
  )
}

const openDatePicker = async () => {
  if (preferredDate.value) {
    const [year, month] = preferredDate.value.split('-').map(Number)
    displayedMonth.value = new Date(year, month - 1, 1)
  }

  isDatePickerOpen.value = true
  await nextTick()
  datePickerDialog.value?.querySelector<HTMLElement>('.date-picker-month-nav button')?.focus()
}

const closeDatePicker = async () => {
  isDatePickerOpen.value = false
  await nextTick()
  datePickerTrigger.value?.focus()
}

const selectDate = (value: string) => {
  preferredDate.value = value
  closeDatePicker()
}

const trapDatePickerFocus = (event: KeyboardEvent) => {
  if (event.key !== 'Tab' || !datePickerDialog.value) return

  const focusable = datePickerDialog.value.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}

const isResponseError = ref(false)
const isRequestError = ref(false)
const isSuccess = ref(false)
const isLoading = ref(false)
const isConfirmInfoVisible = ref(false)

const { toggleModal } = defineProps<{
  toggleModal: () => void
}>()

type ContactModalFormData = {
  contact: FormModel & {
    phone: string
  }
}

const submitHandler = async ({ contact }: ContactModalFormData) => {
  isLoading.value = true
  isConfirmInfoVisible.value = true

  try {
    isSuccess.value = false
    isRequestError.value = false
    isResponseError.value = false

    const contactPayload: FormModel = {
      name: contact.name,
      phone: contact.phone,
      preferredTime: contact.preferredTime,
      preferredDate: contact.preferredDate
    }

    await formPost({ ...contactPayload, turnstileToken: turnstileToken.value })

    isLoading.value = false
    isSuccess.value = true

    reset('contact-modal-form')

  } catch (error) {
    isLoading.value = false

    const axiosError = error as AxiosError<Error>

    if (axiosError.response) {
      isResponseError.value = true
    } else if (axiosError.request) {
      isRequestError.value = true
    }
  }

  isLoading.value = false
}

</script>

<template>
  <section class="contact-modal">
    <div class="contact-modal-inner">
      
      <div @click="toggleModal" class="contact-modal-btn-close">
        <CrossSvg />
      </div>

      <div class="contact-modal-form" v-if="!isConfirmInfoVisible">

        <h2 class="contact-modal-title">{{ $t('weContactYouDescription') }}</h2>

        <FormKit type="form" id="contact-modal-form" #default="{ state }" @submit="submitHandler">

          <FormKit type="group" name="contact">
           
            <div class="form-group-input">
              <label for="name">{{ $t('contactName') }}</label>
              <FormKit type="text" placeholder="Ana" maxLength="30" minLength="3" v-model="name" name="name"
                validation="required" />
            </div>

            <div class="form-group-input">
              <label for="tel">{{ $t('contactPhone') }}</label>
              <FormKit maxLength="10" minLength="10" inputmode="numeric" name="phone"
                oninput="this.value = this.value.replace(/\D/g, '')"
                :validation="[['matches', /^.{10,10}$/], ['required']]" v-model="phone" type="text"
                placeholder="301 456 7890" />
            </div>

            <div class="form-group-time">
              <span class="form-group-time-label">{{ $t('contactPreferredTime') }}</span>
              <div class="form-group-time-layout">
                <FormKit
                  type="radio"
                  name="preferredTime"
                  :options="[
                    { label: '8-9', value: '8-9' },
                    { label: '9-10', value: '9-10' },
                    { label: '10-11', value: '10-11' },
                    { label: '11-12', value: '11-12' },
                    { label: '12-1', value: '12-1' },
                    { label: '1-2', value: '1-2' },
                    { label: '2-3', value: '2-3' },
                    { label: '3-4', value: '3-4' },
                    { label: '4-5', value: '4-5' }
                  ]"
                  outer-class="contact-time-options" />

                <div class="form-group-date">
                  <span class="form-group-date-label">{{ $t('contactPreferredDate') }}</span>
                  <button
                    ref="datePickerTrigger"
                    class="date-picker-trigger"
                    type="button"
                    aria-haspopup="dialog"
                    :aria-expanded="isDatePickerOpen"
                    :aria-label="preferredDateLabel ? `${$t('contactPreferredDate')}: ${preferredDateLabel}` : $t('contactChooseDate')"
                    @click="openDatePicker">
                    <span>{{ preferredDateLabel || $t('contactChooseDate') }}</span>
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <rect x="3.5" y="5" width="17" height="16" rx="2" />
                      <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17" />
                    </svg>
                  </button>
                  <FormKit v-if="preferredDate" type="hidden" name="preferredDate" :value="preferredDate" />
                </div>
              </div>
              <span class="form-group-time-availability">{{ $t('contactPreferredHours') }}</span>
            </div>

            <TurnstileWidget v-model="turnstileToken" :site-key="turnstileSiteKey" />
            <Button :disabled="!state.valid || !turnstileToken" type="submit" :text="$t('send')" />
          </FormKit>

        </FormKit>

      </div>

      <div v-if="isDatePickerOpen" class="date-picker-overlay" @click.self="closeDatePicker">
        <section
          id="contact-date-picker"
          ref="datePickerDialog"
          class="date-picker-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="$t('contactCalendarTitle')"
          tabindex="-1"
          @keydown.esc.stop.prevent="closeDatePicker"
          @keydown="trapDatePickerFocus">
          <div class="date-picker-heading">
            <h3>{{ $t('contactCalendarTitle') }}</h3>
            <button type="button" class="date-picker-close-icon" :aria-label="$t('close')" @click="closeDatePicker">
              <CrossSvg />
            </button>
          </div>

          <div class="date-picker-month-nav">
            <button type="button" :aria-label="$t('contactPreviousMonth')" @click="changeCalendarMonth(-1)">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <h4>{{ monthLabel }}</h4>
            <button type="button" :aria-label="$t('contactNextMonth')" @click="changeCalendarMonth(1)">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>

          <div class="date-picker-weekdays">
            <span v-for="weekday in weekdayLabels" :key="weekday">{{ weekday }}</span>
          </div>

          <div class="date-picker-days">
            <template v-for="(day, index) in calendarDays" :key="index">
              <span v-if="!day" class="date-picker-day-empty" aria-hidden="true"></span>
              <button
                v-else
                type="button"
                class="date-picker-day"
                :class="{ 'is-today': day.isToday, 'is-selected': day.isSelected }"
                :aria-label="`${day.day} ${monthLabel}`"
                :aria-pressed="day.isSelected"
                @click="selectDate(day.value)">
                {{ day.day }}
              </button>
            </template>
          </div>

          <button type="button" class="date-picker-close" @click="closeDatePicker">{{ $t('close') }}</button>
        </section>
      </div>

      <div v-if="isConfirmInfoVisible" class="contact-modal-info">

        <h3 v-show="isLoading" class="contact-modal-title">{{ $t("contactModalLoadingTitle") }}</h3>
        <p v-show="isLoading" class="contact-modal-description">{{ $t("contactModalLoadingInfo") }}</p>
        <Loading v-show="isLoading" />

        <h3 v-show="isSuccess" class="contact-modal-title">{{ $t("contactModalTitle") }}</h3>
        <p v-show="isSuccess" class="contact-modal-description">{{ $t("contactModalDescription") }}</p>

        <h3 v-show="isResponseError" class="contact-modal-title">{{ $t("contactModalResponseErrorTitle") }}</h3>
        <p v-show="isResponseError" class="contact-modal-description">{{ $t("contactModalResponseErrorInfo") }}</p>
        
        <h3 v-show="isRequestError" class="contact-modal-title">{{ $t("contactModalRequestErrorTitle") }}</h3>
        <p v-show="isRequestError" class="contact-modal-description">{{ $t("contactModalRequestErrorInfo") }}</p>

        <Button v-show="!isLoading" class="btn-submit" @click="toggleModal" :text="$t('close')" />

      </div>
    </div>
  </section>
</template>
