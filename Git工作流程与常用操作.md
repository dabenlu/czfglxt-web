# Git工作流程与常用操作指南

## 1. 基本的Git工作流程

### 检查状态
```bash
git status
```

### 添加文件到暂存区
```bash
# 添加单个文件
git add <文件名>

# 添加所有修改的文件
git add .

# 添加特定类型的文件
git add *.tsx
```

### 提交更改
```bash
# 提交暂存区的所有文件
git commit -m "提交说明"

# 直接提交所有已跟踪的文件（跳过暂存区）
git commit -am "提交说明"

# 修改最后一次提交
git commit --amend
```

### 推送到远程仓库
```bash
# 推送到默认分支
git push

# 推送到指定分支
git push origin <分支名>
```

### 从远程仓库拉取更新
```bash
# 拉取并合并远程分支
git pull

# 只拉取不合并
git fetch
```

## 2. 分支管理

### 创建和切换分支
```bash
# 创建新分支
git branch <分支名>

# 切换到指定分支
git switch <分支名>

# 创建并切换到新分支（一步完成）
git switch -c <分支名>
```

### 查看分支
```bash
# 查看本地分支
git branch

# 查看所有分支（包括远程）
git branch -a
```

### 合并分支
```bash
# 切换到目标分支
git switch main

# 合并指定分支到当前分支
git merge <分支名>
```

### 删除分支
```bash
# 删除本地分支
git branch -d <分支名>

# 强制删除本地分支
git branch -D <分支名>

# 删除远程分支
git push origin --delete <分支名>
```

## 3. 查看历史

### 查看提交历史
```bash
# 查看提交历史
git log

# 查看简洁的提交历史
git log --oneline

# 查看带有图形的分支历史
git log --graph --oneline --all

# 查看最近的N次提交
git log -n 10
```

### 查看文件变更
```bash
# 查看工作区的变更
git diff

# 查看暂存区的变更
git diff --staged

# 查看指定提交的变更
git diff <commit-hash-1> <commit-hash-2>
```

## 4. 撤销操作

### 撤销工作区的修改
```bash
# 撤销单个文件的修改
git restore <文件名>

# 撤销所有工作区的修改
git restore .
```

### 撤销暂存区的文件
```bash
# 取消暂存单个文件
git restore --staged <文件名>

# 取消暂存所有文件
git restore --staged .
```

### 撤销提交（保留更改）
```bash
# 撤销最后一次提交，保留更改在暂存区
git reset --soft HEAD~1

# 撤销最后一次提交，保留更改在工作区
git reset --mixed HEAD~1

# 撤销最后一次提交，丢弃所有更改（谨慎使用）
git reset --hard HEAD~1
```

## 5. 常见的Git工作流

### 功能开发工作流
```bash
# 1. 更新本地主分支
git switch main
git pull

# 2. 创建新功能分支
git switch -c feature/new-feature

# 3. 开发功能并提交
git add .
git commit -m "实现新功能"

# 4. 推送到远程仓库
git push -u origin feature/new-feature

# 5. （在Gitee上创建PR并合并）

# 6. 切换回主分支并更新
git switch main
git pull

# 7. 删除功能分支
git branch -d feature/new-feature
git push origin --delete feature/new-feature
```

### 修复bug工作流
```bash
# 1. 切换到主分支并更新
git switch main
git pull

# 2. 创建bug修复分支
git switch -c bugfix/issue-123

# 3. 修复bug并提交
git add .
git commit -m "修复 #123 问题"

# 4. 推送到远程仓库
git push -u origin bugfix/issue-123

# 5. （在Gitee上创建PR并合并）

# 6. 切换回主分支并更新
git switch main
git pull

# 7. 删除bug修复分支
git branch -d bugfix/issue-123
git push origin --delete bugfix/issue-123
```

## 6. 协作开发

### 查看远程仓库
```bash
git remote -v
```

### 添加远程仓库
```bash
git remote add origin <仓库URL>
```

### 同步远程分支
```bash
# 获取远程更新
git fetch

# 查看远程分支
git branch -r

# 拉取远程分支到本地
git switch -c <本地分支名> origin/<远程分支名>
```

## 7. 标签管理（版本发布）

### 创建标签
```bash
# 创建轻量标签
git tag v1.0.0

# 创建带注释的标签
git tag -a v1.0.0 -m "版本1.0.0发布"
```

### 推送标签
```bash
# 推送单个标签
git push origin v1.0.0

# 推送所有标签
git push origin --tags
```

### 查看标签
```bash
git tag
```

### 切换到标签
```bash
git switch --detach v1.0.0
```

## 8. 实用技巧

### 查看谁修改了文件
```bash
git blame <文件名>
```

### 暂存当前更改
```bash
# 暂存当前更改
git stash

# 查看暂存列表
git stash list

# 恢复暂存
git stash pop

# 应用指定的暂存
git stash apply stash@{0}

# 删除暂存
git stash drop stash@{0}

# 清空所有暂存
git stash clear
```

### 搜索提交历史
```bash
# 搜索提交信息
git log --grep="搜索关键词"

# 搜索文件内容变更
git log -S"搜索文本"

# 搜索指定文件的变更
git log -- <文件名>
```

### 查看文件历史
```bash
git log --oneline -- <文件名>
```

## 9. 配置Git

### 查看配置
```bash
# 查看全局配置
git config --global --list

# 查看本地配置
git config --local --list
```

### 设置用户名和邮箱
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 设置默认编辑器
```bash
git config --global core.editor "code --wait"
```

### 设置默认分支名称
```bash
git config --global init.defaultBranch main
```

## 10. 常见问题解决

### 冲突解决
当合并分支时出现冲突，Git会在文件中标记冲突部分，需要手动解决：

1. 编辑冲突文件，解决冲突
2. 保存文件
3. 执行 `git add <冲突文件>`
4. 执行 `git commit` 完成合并

### 忽略文件
创建 `.gitignore` 文件，添加需要忽略的文件和目录：

```
# 依赖目录
node_modules/

# 构建输出
dist/

# 环境变量文件
.env

# IDE文件
.vscode/
.idea/

# 系统文件
.DS_Store
Thumbs.db
```

### 撤销已经推送的提交
```bash
# 查看提交历史，找到要撤销的提交哈希
git log --oneline

# 撤销指定提交（谨慎使用）
git revert <commit-hash>

# 推送到远程仓库
git push
```

## 11. 命令速查表

| 命令 | 功能 |
|------|------|
| `git status` | 查看工作区状态 |
| `git add` | 添加文件到暂存区 |
| `git commit` | 提交更改 |
| `git push` | 推送到远程仓库 |
| `git pull` | 拉取并合并远程更新 |
| `git branch` | 管理分支 |
| `git switch` | 切换分支 |
| `git merge` | 合并分支 |
| `git log` | 查看提交历史 |
| `git diff` | 查看文件变更 |
| `git restore` | 撤销修改 |
| `git reset` | 重置提交 |
| `git stash` | 暂存更改 |
| `git tag` | 管理标签 |
| `git remote` | 管理远程仓库 |
| `git config` | 配置Git |

## 12. 最佳实践

1. **频繁提交**：每次完成一个小功能或修复一个bug就提交一次
2. **提交信息清晰**：使用简洁明了的提交信息，说明做了什么更改
3. **使用分支**：为每个功能或bug修复创建单独的分支
4. **定期同步**：定期从远程仓库拉取更新，避免冲突
5. **代码审查**：通过PR（Pull Request）进行代码审查
6. **使用标签**：为重要版本创建标签，便于回溯
7. **备份**：确保远程仓库安全，避免本地数据丢失
8. **学习Git**：持续学习Git的高级功能，提高工作效率

通过遵循这些最佳实践，您可以更有效地管理代码版本，提高团队协作效率。