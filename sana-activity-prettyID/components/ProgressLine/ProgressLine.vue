<template>
    <view class="progress-line" :style="{height: height + 'px'}">
        <view class="progress-line-item">
            <view class="progress-line-item-title" :style="{width: now / total * 100 + '%'}">
                <view class="progress-line-text">{{now}} / {{total}}</view>
            </view>
           
        </view>
    </view>
</template>

<script>
export default {
    props: {
        now: {
            type: Number,
            default: 10
        },
        total: {
            type: Number,
            default: 100
        },
        height: {
            type: Number,
            default: 25
        }
    }
}
</script>

<style lang="scss" scoped>
.progress-line {
    width: 100%;
    border-radius: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
}   

.progress-line-item {
    width: 100%;
    height:100%;
    border-radius: 50px;
    background: rgba(0, 0, 0, 0.3);

}

.progress-line-item-title {
    width: 100%;
    height: 100%;
    background-color: #ffb93f;
    border-radius: 50px;
    
}


.progress-line-text{
    position: absolute;
    color: #fff;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
}

</style>