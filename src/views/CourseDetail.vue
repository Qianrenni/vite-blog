<template>
  <div class="container-column">
    <QMarkdownRender
      :content="markdownContent"
      :show-copy="false"
      class="scroll-container"
      style="height: calc(100vh - 2.5rem)"
      ref="container"
    >
    </QMarkdownRender>
  </div>
</template>
<script setup lang="ts">
import { ref, onBeforeMount, watch, useTemplateRef, nextTick } from "vue";
import { useRoute } from "vue-router";
import { QMarkdownRender } from "qyani-components";
defineOptions({
  name: "CourseDetail",
});
const route = useRoute();
const refContainer = useTemplateRef("container");
const markdownContent = ref("");
const loadMarkdownContent = async (filePath: string) => {
  try {
    let cachedContent = sessionStorage.getItem(filePath);
    if (cachedContent) {
      console.log("Using cached content");
      markdownContent.value = cachedContent;
      return;
    }
    const response = await fetch(`/assets/md/${filePath}`);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const content = await response.text();
    markdownContent.value = content;
    sessionStorage.setItem(filePath, content);
  } catch (err) {
    console.log(err);
    markdownContent.value = `<h2>无法加载 ${filePath}</h2>`;
  }
};
onBeforeMount(() => {
  loadMarkdownContent(route.query.file_path as string);
});
watch(
  () => route.query.file_path,
  (filePath) => {
    loadMarkdownContent(filePath as string);
  },
);
watch(
  () => markdownContent.value,
  () => {
    nextTick(() => {
      refContainer.value?.scrollTo({
        top: 0,
      });
    });
  },
);
</script>
<style scoped></style>
