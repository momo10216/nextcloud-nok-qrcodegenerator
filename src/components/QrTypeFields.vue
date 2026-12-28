<script setup>
import { t } from '@nextcloud/l10n'
import { MAX_EMBEDDED_FILE_BYTES, QR_TYPES } from '../services/qrTypes'

const props = defineProps({
  type: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    default: '',
  },
  fileName: {
    type: String,
    default: '',
  },
  vcard: {
    type: Object,
    required: true,
  },
  wifi: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits([
  'update:url',
  'update:fileDataUrl',
  'update:fileName',
  'update:vcard',
  'update:wifi',
  'file-error',
])

function readQrFile(file) {
  emit('update:fileDataUrl', '')
  emit('update:fileName', '')
  if (!file) {
    return
  }
  if (file.size > MAX_EMBEDDED_FILE_BYTES) {
    emit('file-error', t('nokqrcodegenerator', 'The file must be 800 bytes or smaller.'))
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      emit('update:fileDataUrl', reader.result)
      emit('update:fileName', file.name)
    } else {
      emit('file-error', t('nokqrcodegenerator', 'The uploaded file could not be read.'))
    }
  }
  reader.onerror = () => {
    emit('file-error', t('nokqrcodegenerator', 'The uploaded file could not be read.'))
  }
  reader.readAsDataURL(file)
}

function updateVCard(field, value) {
  emit('update:vcard', { ...props.vcard, [field]: value })
}

function updateWiFi(field, value) {
  emit('update:wifi', { ...props.wifi, [field]: value })
}

function updateList(field, index, value) {
  const entries = props.vcard[field].map((entry, entryIndex) => entryIndex === index ? value : entry)
  updateVCard(field, entries)
}

function updateListField(field, index, key, value) {
  updateList(field, index, { ...props.vcard[field][index], [key]: value })
}

function addListItem(field, item) {
  updateVCard(field, [...props.vcard[field], item])
}

function removeListItem(field, index) {
  updateVCard(field, props.vcard[field].filter((_, entryIndex) => entryIndex !== index))
}
</script>

<template>
  <div v-if="type === QR_TYPES.url" class="qr-generator__type-fields">
    <label for="qr-url">{{ t('nokqrcodegenerator', 'URL') }}</label>
    <input
      id="qr-url"
      :value="url"
      type="url"
      placeholder="https://example.com"
      autocomplete="off"
      required
      @input="$emit('update:url', $event.target.value)"
    >
  </div>
  <div v-else-if="type === QR_TYPES.file" class="qr-generator__type-fields">
    <label for="qr-file">{{ t('nokqrcodegenerator', 'Upload file (up to 800 bytes)') }}</label>
    <input id="qr-file" type="file" @change="readQrFile($event.target.files[0])">
    <span v-if="fileName" class="qr-generator__filename">{{ fileName }}</span>
  </div>
  <div v-else-if="type === QR_TYPES.vcard" class="qr-generator__type-fields qr-generator__vcard-fields">
    <fieldset>
      <legend>{{ t('nokqrcodegenerator', 'Name') }}</legend>
      <label for="vcard-prefix">{{ t('nokqrcodegenerator', 'Name prefix') }}</label>
      <input id="vcard-prefix" :value="vcard.prefix" type="text" @input="updateVCard('prefix', $event.target.value)">
      <label for="vcard-first-name">{{ t('nokqrcodegenerator', 'First name') }}</label>
      <input id="vcard-first-name" :value="vcard.firstName" type="text" @input="updateVCard('firstName', $event.target.value)">
      <label for="vcard-middle-name">{{ t('nokqrcodegenerator', 'Middle name') }}</label>
      <input id="vcard-middle-name" :value="vcard.middleName" type="text" @input="updateVCard('middleName', $event.target.value)">
      <label for="vcard-last-name">{{ t('nokqrcodegenerator', 'Last name') }}</label>
      <input id="vcard-last-name" :value="vcard.lastName" type="text" @input="updateVCard('lastName', $event.target.value)">
      <label for="vcard-suffix">{{ t('nokqrcodegenerator', 'Name suffix') }}</label>
      <input id="vcard-suffix" :value="vcard.suffix" type="text" @input="updateVCard('suffix', $event.target.value)">
      <label for="vcard-nickname">{{ t('nokqrcodegenerator', 'Nickname') }}</label>
      <input id="vcard-nickname" :value="vcard.nickname" type="text" @input="updateVCard('nickname', $event.target.value)">
      <label for="vcard-maiden-name">{{ t('nokqrcodegenerator', 'Maiden name') }}</label>
      <input id="vcard-maiden-name" :value="vcard.maidenName" type="text" @input="updateVCard('maidenName', $event.target.value)">
      <label for="vcard-phonetic-first-name">{{ t('nokqrcodegenerator', 'Phonetic first name') }}</label>
      <input id="vcard-phonetic-first-name" :value="vcard.phoneticFirstName" type="text" @input="updateVCard('phoneticFirstName', $event.target.value)">
      <label for="vcard-phonetic-middle-name">{{ t('nokqrcodegenerator', 'Phonetic middle name') }}</label>
      <input id="vcard-phonetic-middle-name" :value="vcard.phoneticMiddleName" type="text" @input="updateVCard('phoneticMiddleName', $event.target.value)">
      <label for="vcard-phonetic-last-name">{{ t('nokqrcodegenerator', 'Phonetic last name') }}</label>
      <input id="vcard-phonetic-last-name" :value="vcard.phoneticLastName" type="text" @input="updateVCard('phoneticLastName', $event.target.value)">
    </fieldset>

    <fieldset>
      <legend>{{ t('nokqrcodegenerator', 'Organization') }}</legend>
      <label for="vcard-organization">{{ t('nokqrcodegenerator', 'Organization') }}</label>
      <input id="vcard-organization" :value="vcard.organization" type="text" @input="updateVCard('organization', $event.target.value)">
      <label for="vcard-department">{{ t('nokqrcodegenerator', 'Department') }}</label>
      <input id="vcard-department" :value="vcard.department" type="text" @input="updateVCard('department', $event.target.value)">
      <label for="vcard-title">{{ t('nokqrcodegenerator', 'Job title') }}</label>
      <input id="vcard-title" :value="vcard.title" type="text" @input="updateVCard('title', $event.target.value)">
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Phone numbers') }}</legend>
      <div v-for="(entry, index) in vcard.phones" :key="index" class="qr-generator__entry">
        <select :value="entry.type" :aria-label="t('nokqrcodegenerator', 'Phone type')" @change="updateListField('phones', index, 'type', $event.target.value)">
          <option value="mobile">{{ t('nokqrcodegenerator', 'Mobile') }}</option>
          <option value="home">{{ t('nokqrcodegenerator', 'Home') }}</option>
          <option value="work">{{ t('nokqrcodegenerator', 'Work') }}</option>
          <option value="main">{{ t('nokqrcodegenerator', 'Main') }}</option>
          <option value="home fax">{{ t('nokqrcodegenerator', 'Home fax') }}</option>
          <option value="work fax">{{ t('nokqrcodegenerator', 'Work fax') }}</option>
          <option value="pager">{{ t('nokqrcodegenerator', 'Pager') }}</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.value" type="tel" :aria-label="t('nokqrcodegenerator', 'Phone number')" @input="updateListField('phones', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('phones', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('phones', { type: 'mobile', value: '' })">{{ t('nokqrcodegenerator', 'Add phone') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Email addresses') }}</legend>
      <div v-for="(entry, index) in vcard.emails" :key="index" class="qr-generator__entry">
        <select :value="entry.type" :aria-label="t('nokqrcodegenerator', 'Email type')" @change="updateListField('emails', index, 'type', $event.target.value)">
          <option value="home">{{ t('nokqrcodegenerator', 'Personal') }}</option>
          <option value="work">{{ t('nokqrcodegenerator', 'Work') }}</option>
          <option value="mobile">{{ t('nokqrcodegenerator', 'Mobile') }}</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.value" type="email" :aria-label="t('nokqrcodegenerator', 'Email address')" @input="updateListField('emails', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('emails', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('emails', { type: 'home', value: '' })">{{ t('nokqrcodegenerator', 'Add email') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Postal addresses') }}</legend>
      <div v-for="(entry, index) in vcard.addresses" :key="index" class="qr-generator__entry qr-generator__address-entry">
        <select :value="entry.type" :aria-label="t('nokqrcodegenerator', 'Address type')" @change="updateListField('addresses', index, 'type', $event.target.value)">
          <option value="home">{{ t('nokqrcodegenerator', 'Home') }}</option>
          <option value="work">{{ t('nokqrcodegenerator', 'Work') }}</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.poBox" :placeholder="t('nokqrcodegenerator', 'PO box')" @input="updateListField('addresses', index, 'poBox', $event.target.value)">
        <input :value="entry.extended" :placeholder="t('nokqrcodegenerator', 'Apartment or suite')" @input="updateListField('addresses', index, 'extended', $event.target.value)">
        <input :value="entry.street" :placeholder="t('nokqrcodegenerator', 'Street')" @input="updateListField('addresses', index, 'street', $event.target.value)">
        <input :value="entry.locality" :placeholder="t('nokqrcodegenerator', 'City')" @input="updateListField('addresses', index, 'locality', $event.target.value)">
        <input :value="entry.region" :placeholder="t('nokqrcodegenerator', 'State or region')" @input="updateListField('addresses', index, 'region', $event.target.value)">
        <input :value="entry.postalCode" :placeholder="t('nokqrcodegenerator', 'Postal code')" @input="updateListField('addresses', index, 'postalCode', $event.target.value)">
        <input :value="entry.country" :placeholder="t('nokqrcodegenerator', 'Country')" @input="updateListField('addresses', index, 'country', $event.target.value)">
        <button type="button" @click="removeListItem('addresses', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('addresses', { type: 'home', poBox: '', extended: '', street: '', locality: '', region: '', postalCode: '', country: '' })">{{ t('nokqrcodegenerator', 'Add address') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Websites') }}</legend>
      <div v-for="(entry, index) in vcard.urls" :key="index" class="qr-generator__entry">
        <select :value="entry.type" @change="updateListField('urls', index, 'type', $event.target.value)">
          <option value="homepage">{{ t('nokqrcodegenerator', 'Homepage') }}</option>
          <option value="work">{{ t('nokqrcodegenerator', 'Work') }}</option>
          <option value="profile">{{ t('nokqrcodegenerator', 'Profile') }}</option>
          <option value="blog">{{ t('nokqrcodegenerator', 'Blog') }}</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.value" type="url" :aria-label="t('nokqrcodegenerator', 'Website')" @input="updateListField('urls', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('urls', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('urls', { type: 'homepage', value: '' })">{{ t('nokqrcodegenerator', 'Add website') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Instant messaging') }}</legend>
      <div v-for="(entry, index) in vcard.instantMessaging" :key="index" class="qr-generator__entry">
        <select :value="entry.service" @change="updateListField('instantMessaging', index, 'service', $event.target.value)">
          <option value="skype">Skype</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="telegram">Telegram</option>
          <option value="signal">Signal</option>
          <option value="aim">AIM</option>
          <option value="icq">ICQ</option>
          <option value="jabber">Jabber</option>
          <option value="msn">MSN</option>
          <option value="qq">QQ</option>
          <option value="yahoo">Yahoo</option>
        </select>
        <input :value="entry.value" type="text" :aria-label="t('nokqrcodegenerator', 'Messaging username')" @input="updateListField('instantMessaging', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('instantMessaging', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('instantMessaging', { service: 'skype', value: '' })">{{ t('nokqrcodegenerator', 'Add messaging account') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Social profiles') }}</legend>
      <div v-for="(entry, index) in vcard.socialProfiles" :key="index" class="qr-generator__entry">
        <select :value="entry.service" @change="updateListField('socialProfiles', index, 'service', $event.target.value)">
          <option value="twitter">Twitter / X</option>
          <option value="facebook">Facebook</option>
          <option value="linkedin">LinkedIn</option>
          <option value="instagram">Instagram</option>
          <option value="snapchat">Snapchat</option>
          <option value="mastodon">Mastodon</option>
          <option value="github">GitHub</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.value" type="text" :aria-label="t('nokqrcodegenerator', 'Social profile username or URL')" @input="updateListField('socialProfiles', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('socialProfiles', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('socialProfiles', { service: 'twitter', value: '' })">{{ t('nokqrcodegenerator', 'Add social profile') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Related people') }}</legend>
      <div v-for="(entry, index) in vcard.relations" :key="index" class="qr-generator__entry">
        <select :value="entry.type" @change="updateListField('relations', index, 'type', $event.target.value)">
          <option value="assistant">{{ t('nokqrcodegenerator', 'Assistant') }}</option>
          <option value="brother">{{ t('nokqrcodegenerator', 'Brother') }}</option>
          <option value="child">{{ t('nokqrcodegenerator', 'Child') }}</option>
          <option value="domestic partner">{{ t('nokqrcodegenerator', 'Domestic partner') }}</option>
          <option value="father">{{ t('nokqrcodegenerator', 'Father') }}</option>
          <option value="friend">{{ t('nokqrcodegenerator', 'Friend') }}</option>
          <option value="manager">{{ t('nokqrcodegenerator', 'Manager') }}</option>
          <option value="mother">{{ t('nokqrcodegenerator', 'Mother') }}</option>
          <option value="parent">{{ t('nokqrcodegenerator', 'Parent') }}</option>
          <option value="partner">{{ t('nokqrcodegenerator', 'Partner') }}</option>
          <option value="referred by">{{ t('nokqrcodegenerator', 'Referred by') }}</option>
          <option value="relative">{{ t('nokqrcodegenerator', 'Relative') }}</option>
          <option value="sister">{{ t('nokqrcodegenerator', 'Sister') }}</option>
          <option value="spouse">{{ t('nokqrcodegenerator', 'Spouse') }}</option>
        </select>
        <input :value="entry.value" type="text" :aria-label="t('nokqrcodegenerator', 'Related person')" @input="updateListField('relations', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('relations', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('relations', { type: 'friend', value: '' })">{{ t('nokqrcodegenerator', 'Add related person') }}</button>
    </fieldset>

    <fieldset class="qr-generator__repeatable">
      <legend>{{ t('nokqrcodegenerator', 'Dates') }}</legend>
      <div v-for="(entry, index) in vcard.birthdays" :key="index" class="qr-generator__entry">
        <select :value="entry.type" @change="updateListField('birthdays', index, 'type', $event.target.value)">
          <option value="birthday">{{ t('nokqrcodegenerator', 'Birthday') }}</option>
          <option value="anniversary">{{ t('nokqrcodegenerator', 'Anniversary') }}</option>
          <option value="other">{{ t('nokqrcodegenerator', 'Other') }}</option>
        </select>
        <input :value="entry.value" type="date" :aria-label="t('nokqrcodegenerator', 'Date')" @input="updateListField('birthdays', index, 'value', $event.target.value)">
        <button type="button" @click="removeListItem('birthdays', index)">{{ t('nokqrcodegenerator', 'Remove') }}</button>
      </div>
      <button type="button" @click="addListItem('birthdays', { type: 'birthday', value: '' })">{{ t('nokqrcodegenerator', 'Add date') }}</button>
      <label for="vcard-anniversary">{{ t('nokqrcodegenerator', 'Anniversary') }}</label>
      <input id="vcard-anniversary" :value="vcard.anniversary" type="date" @input="updateVCard('anniversary', $event.target.value)">
    </fieldset>

    <fieldset>
      <legend>{{ t('nokqrcodegenerator', 'Notes') }}</legend>
      <label for="vcard-note">{{ t('nokqrcodegenerator', 'Note') }}</label>
      <textarea id="vcard-note" :value="vcard.note" rows="4" @input="updateVCard('note', $event.target.value)"></textarea>
    </fieldset>
  </div>
  <div v-if="type === QR_TYPES.wifi" class="qr-generator__type-fields">
    <label for="qr-wifi-ssid">{{ t('nokqrcodegenerator', 'SSID') }}</label>
    <input
      id="qr-wifi-ssid"
      :value="wifi.ssid"
      type="text"
      placeholder="MyNetwork"
      autocomplete="off"
      required
      @input="updateWiFi('ssid', $event.target.value)"
    >
    <label for="qr-wifi-security">{{ t('nokqrcodegenerator', 'Security') }}</label>
    <select
      id="qr-wifi-security"
      :value="wifi.security"
      @change="updateWiFi('security', $event.target.value)"
    >
      <option value="WPA">WPA/WPA2/WPA3</option>
      <option value="WEP">WEP</option>
      <option value="nopass">{{ t('nokqrcodegenerator', 'No password') }}</option>
    </select>
    <template v-if="wifi.security !== 'nopass'">
      <label for="qr-wifi-password">{{ t('nokqrcodegenerator', 'Password') }}</label>
      <input
        id="qr-wifi-password"
        :value="wifi.password"
        type="password"
        placeholder="••••••••"
        autocomplete="off"
        :required="wifi.security !== 'nopass'"
        @input="updateWiFi('password', $event.target.value)"
      >
    </template>
    <label class="qr-generator__checkbox-field" for="qr-wifi-hidden">
      <span>{{ t('nokqrcodegenerator', 'Hidden network') }}</span>
      <input
        id="qr-wifi-hidden"
        :checked="wifi.hidden"
        type="checkbox"
        @change="updateWiFi('hidden', $event.target.checked)"
      >
    </label>
  </div>
</template>
