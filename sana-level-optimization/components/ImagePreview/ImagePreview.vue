<template>
    <div class="image-preview-container" v-if="isShow" @click="closePreview">
        <div class="image-preview-content" @click.stop>
            <img class="preview-img" :src="imageUrl" alt="预览图片">
            <div class="close-btn" @click="closePreview"></div>
        </div>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
    isShow: {
        type: Boolean,
        default: false
    },
    imageUrl: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:isShow'])

const closePreview = () => {
    emit('update:isShow', false)
}
</script>

<style scoped>
.image-preview-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.image-preview-content {
    position: relative;
    max-width: 50%;
    max-height: 50%;
}

.image-preview-content img {
    max-width: 100%;
    max-height: 90vh;
    object-fit: contain;
}

.close-btn {
    position: absolute;
    top: -30px;
    right: -20px;
    width: 2rem;
    height: 2rem;
    background: url('@/static/close.png') no-repeat;
    background-size: 100% 100%;
    cursor: pointer;
}

.preview-img{
	width: 100%;
	height: 100%;
}
</style> 