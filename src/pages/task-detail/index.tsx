import React, { useState, useMemo } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useTaskStore } from '@/store/useTaskStore';
import { getTaskTypeText, getStatusText, formatTime, getDurationText } from '@/utils';
import type { Task, TaskNode } from '@/types/task';

const TaskDetailPage: React.FC = () => {
  const router = useRouter();
  const { tasks, currentRole, acceptTask, updateTaskNode, completeTask } = useTaskStore();
  const [fuelValue, setFuelValue] = useState(2.0);

  const taskId = router.params.id;
  const task = useMemo(() => tasks.find(t => t.id === taskId), [tasks, taskId]);

  if (!task) {
    return (
      <View className={styles.page}>
        <Text>任务不存在</Text>
      </View>
    );
  }

  const berthText = task.berthTo
    ? `${task.berthFrom ? task.berthFrom.name + ' → ' : ''}${task.berthTo.name}`
    : task.berthFrom?.name || '--';

  const handleAccept = () => {
    Taro.showModal({
      title: '确认接单',
      content: `确定接受任务 ${task.taskNo}？`,
      success: (res) => {
        if (res.confirm) {
          acceptTask(task.id, 't1');
          Taro.showToast({
            title: '接单成功',
            icon: 'success',
          });
        }
      },
    });
  };

  const handleReportNode = (node: TaskNode) => {
    const now = new Date().toISOString();
    Taro.showModal({
      title: `上报${node.title}`,
      editable: true,
      placeholderText: '请输入备注信息（选填）',
      success: (res) => {
        if (res.confirm) {
          updateTaskNode(task.id, node.id, now, res.content);
          Taro.showToast({
            title: '上报成功',
            icon: 'success',
          });
        }
      },
    });
  };

  const handleComplete = () => {
    Taro.showModal({
      title: '完成任务',
      content: `确定完成任务 ${task.taskNo}？请确认油耗和异常说明已填写。`,
      success: (res) => {
        if (res.confirm) {
          completeTask(task.id, fuelValue);
          Taro.showToast({
            title: '任务已完成',
            icon: 'success',
          });
        }
      },
    });
  };

  const handleUploadImage = () => {
    Taro.chooseImage({
      count: 1,
      success: () => {
        Taro.showToast({
          title: '上传成功',
          icon: 'success',
        });
      },
    });
  };

  const handleVoice = () => {
    Taro.showToast({
      title: '语音备注功能',
      icon: 'none',
    });
  };

  const getNextNode = () => {
    return task.nodes.find(n => !n.completed);
  };

  const nextNode = getNextNode();

  return (
    <View className={styles.page}>
      <View className={styles.headerCard}>
        <Text className={styles.taskNo}>{task.taskNo}</Text>
        <View className={styles.taskTypeBadge}>
          <Text>{getTaskTypeText(task.type)}</Text>
        </View>
        <View className={styles.shipInfo}>
          <View>
            <Text className={styles.shipName}>{task.ship.name}</Text>
            <Text className={styles.shipDetail}>
              {task.ship.tonnage ? `${task.ship.tonnage / 1000}万吨 · ` : ''}
              {task.ship.flag || '未知船旗'}
            </Text>
          </View>
          <View className={styles.statusBadge}>
            <Text>{getStatusText(task.status)}</Text>
          </View>
        </View>
      </View>

      <View className={styles.infoSection}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📍</Text>
          任务信息
        </Text>
        <View className={styles.infoGrid}>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>作业泊位</Text>
            <Text className={styles.infoValue}>{berthText}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>拖轮数量</Text>
            <Text className={styles.infoValue}>{task.tugCount}艘</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>计划时间</Text>
            <Text className={styles.infoValue}>{formatTime(task.planTime)}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>调度员</Text>
            <Text className={styles.infoValue}>{task.dispatcher}</Text>
          </View>
          {task.actualStartTime && task.actualEndTime && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>作业时长</Text>
              <Text className={styles.infoValue}>
                {getDurationText(task.actualStartTime, task.actualEndTime)}
              </Text>
            </View>
          )}
          {task.fuelConsumption !== undefined && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>油耗</Text>
              <Text className={styles.infoValue}>{task.fuelConsumption}吨</Text>
            </View>
          )}
        </View>
        {task.description && (
          <View style={{ marginTop: '24rpx', paddingTop: '24rpx', borderTop: '1rpx solid #f2f3f5' }}>
            <Text className={styles.infoLabel}>任务描述</Text>
            <Text style={{ fontSize: '28rpx', color: '#4e5969', marginTop: '8rpx', lineHeight: 1.6, display: 'block' }}>
              {task.description}
            </Text>
          </View>
        )}
      </View>

      <View className={styles.infoSection}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>⏱️</Text>
          任务节点
        </Text>
        <View className={styles.timeline}>
          {task.nodes.map((node, index) => {
            const isCompleted = node.completed;
            const isCurrent = !isCompleted && (index === 0 || task.nodes[index - 1].completed);
            return (
              <View key={node.id} className={styles.timelineItem}>
                <View className={classnames(
                  styles.timelineDot,
                  isCompleted && styles.completed,
                  isCurrent && styles.current,
                )} />
                <View className={styles.nodeContent}>
                  <View className={styles.nodeInfo}>
                    <Text className={classnames(styles.nodeTitle, !isCompleted && !isCurrent && styles.muted)}>
                      {node.title}
                    </Text>
                    {node.time && (
                      <Text className={styles.nodeTime}>{formatTime(node.time)}</Text>
                    )}
                    {node.remark && (
                      <View className={styles.nodeRemark}>
                        <Text>{node.remark}</Text>
                      </View>
                    )}
                  </View>
                  {currentRole === 'captain' && !isCompleted && isCurrent && (
                    <View className={styles.nodeAction} onClick={() => handleReportNode(node)}>
                      <Text className={styles.nodeActionText}>上报</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {task.tugs.length > 0 && (
        <View className={styles.infoSection}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>🚢</Text>
            执行拖轮
          </Text>
          <View className={styles.tugList}>
            {task.tugs.map(tug => (
              <View key={tug.id} className={styles.tugItem}>
                <View className={styles.tugIcon}>
                  <Text>⚓</Text>
                </View>
                <View className={styles.tugInfo}>
                  <Text className={styles.tugName}>{tug.name}</Text>
                  <Text className={styles.tugDetail}>
                    {tug.horsepower}匹 · 船长：{tug.captain}
                  </Text>
                </View>
                <View className={classnames(styles.tugStatus, styles[tug.status])}>
                  <Text>{tug.status === 'working' ? '作业中' : '待命'}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className={styles.mediaSection}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📷</Text>
          作业资料
        </Text>
        <View className={styles.mediaGrid}>
          {task.media.filter(m => m.type === 'image').map(media => (
            <View key={media.id} className={styles.mediaItem}>
              <Image className={styles.mediaImage} src={media.url} mode="aspectFill" />
            </View>
          ))}
          {task.media.filter(m => m.type === 'voice').map(media => (
            <View key={media.id} className={styles.mediaItem}>
              <View className={styles.mediaVoice} onClick={handleVoice}>
                <Text className={styles.voiceIcon}>🎙️</Text>
                <Text className={styles.voiceDuration}>{media.duration}"</Text>
              </View>
            </View>
          ))}
          {currentRole === 'captain' && task.status !== 'completed' && (
            <>
              <View className={styles.mediaUpload} onClick={handleUploadImage}>
                <Text className={styles.uploadIcon}>📷</Text>
                <Text className={styles.uploadText}>照片</Text>
              </View>
              <View className={styles.mediaUpload} onClick={handleVoice}>
                <Text className={styles.uploadIcon}>🎤</Text>
                <Text className={styles.uploadText}>语音</Text>
              </View>
            </>
          )}
        </View>
      </View>

      {task.status !== 'completed' && currentRole === 'captain' && (
        <View className={styles.infoSection}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>⛽</Text>
            油耗记录
          </Text>
          <View className={styles.fuelInput}>
            <View className={styles.fuelBtn} onClick={() => setFuelValue(Math.max(0, +(fuelValue - 0.1).toFixed(1)))}>
              <Text>−</Text>
            </View>
            <View>
              <Text className={styles.fuelValue}>{fuelValue.toFixed(1)}</Text>
            </View>
            <Text className={styles.fuelUnit}>吨</Text>
            <View className={styles.fuelBtn} onClick={() => setFuelValue(+(fuelValue + 0.1).toFixed(1))}>
              <Text>+</Text>
            </View>
          </View>
        </View>
      )}

      {task.anomaly && (
        <View className={styles.infoSection}>
          <Text className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>⚠️</Text>
            异常说明
          </Text>
          <Text style={{ fontSize: '28rpx', color: '#f53f3f', lineHeight: 1.6 }}>{task.anomaly}</Text>
        </View>
      )}

      {currentRole === 'captain' && task.status === 'pending' && (
        <View className={styles.bottomBar}>
          <View className={classnames(styles.barBtn, styles.primary)} onClick={handleAccept}>
            <Text className={classnames(styles.barBtnText, styles.primary)}>一键接单</Text>
          </View>
        </View>
      )}

      {currentRole === 'captain' && (task.status === 'accepted' || task.status === 'in_progress') && (
        <View className={styles.bottomBar}>
          <View className={classnames(styles.barBtn, styles.secondary)} onClick={handleVoice}>
            <Text className={classnames(styles.barBtnText, styles.secondary)}>语音备注</Text>
          </View>
          {nextNode ? (
            <View className={classnames(styles.barBtn, styles.primary)} onClick={() => handleReportNode(nextNode)}>
              <Text className={classnames(styles.barBtnText, styles.primary)}>上报{nextNode.title}</Text>
            </View>
          ) : (
            <View className={classnames(styles.barBtn, styles.primary)} onClick={handleComplete}>
              <Text className={classnames(styles.barBtnText, styles.primary)}>完成任务</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default TaskDetailPage;
