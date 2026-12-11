<script setup lang="ts">
import { Section, SectionContent } from '@/components/sections'
import { ContactsData } from '@/data/Contact.data'
import { ContactsLink } from '.'

const resumeLink = '/cv/'
</script>

<template>
    <Section>
      <SectionContent variant="inline">
        <ContactsLink :url="resumeLink" name="Резюме" />
        <ContactsLink
          v-for="contact in ContactsData"
          :key="contact.tag"
        :url="contact.url"
        :name="contact.name"
        :tag="contact.tag"
      />
    </SectionContent>
  </Section>
</template>
