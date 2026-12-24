import topicsRaw from '../../content/topics.json';
import type { Post, Topic } from '../domain/types';
import { sortPostsNewestFirst } from '../domain/filters';

const postModules = import.meta.glob('../../content/posts/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, Post>;

export function getAllTopics(): Topic[] {
  return topicsRaw as Topic[];
}

export function getActiveTopics(): Topic[] {
  return getAllTopics().filter((topic) => topic.active);
}

export function getTopicBySlug(slug: string): Topic | undefined {
  return getAllTopics().find((topic) => topic.slug === slug);
}

export function getAllPosts(): Post[] {
  return sortPostsNewestFirst(Object.values(postModules));
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getPostsByTopic(topicSlug: string): Post[] {
  return getAllPosts().filter((post) => post.topicSlug === topicSlug);
}
