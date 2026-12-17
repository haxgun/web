<script setup lang="ts">
import { Section, SectionContent } from '@/components/sections'
import { ContactsData } from '@/data/Contact.data'
import ContactsLink from './ContactsLink.vue'

const resumeLink = '/cv/'
</script>

<template>
  <Section>
    <SectionContent variant="inline">
      <ContactsLink :url="resumeLink" name="Резюме" />
      <ContactsLink v-for="contact in ContactsData" :key="contact.url" v-bind="contact" />
    </SectionContent>
  </Section>
</template>
