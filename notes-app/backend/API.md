# Notes API

Notes 服务的 REST API 文档。

- **Base URL**：`http://localhost:3000`
- **所有路径前缀**：`/api/notes`
- **请求/响应格式**：JSON（`Content-Type: application/json`）

---

## 目录

- [数据模型](#数据模型)
- [统一错误格式](#统一错误格式)
- [错误码一览](#错误码一览)
- [状态码一览](#状态码一览)
- [接口列表](#接口列表)
  - [GET /api/notes（列表：分页 / 搜索 / 排序）](#get-apinotes列表分页--搜索--排序)
  - [GET /api/notes/:id（查单个）](#get-apinotesid查单个)
  - [POST /api/notes（新增）](#post-apinotes新增)
  - [PUT /api/notes/:id（更新）](#put-apinotesid更新)
  - [DELETE /api/notes/:id（删除）](#delete-apinotesid删除)

---

## 数据模型

### Note

```json
{
  "id": 3,
  "title": "my note",
  "content": "hello world",
  "created_at": "2026-07-07T08:17:58.000Z"
}
```

| 字段         | 类型              | 说明                                         |
| ------------ | ----------------- | -------------------------------------------- |
| `id`         | number            | 主键，正整数                                 |
| `title`      | string            | 标题（必填，不能为空 / 纯空格）              |
| `content`    | string            | 内容                                         |
| `created_at` | string (ISO 8601) | 创建时间，JSON 中为 ISO 字符串（DB 为时间戳）|

---

## 统一错误格式

**所有**错误响应都是同一个结构：

```json
{
  "error": {
    "message": "human-readable description",
    "code": "MACHINE_READABLE_CODE"
  }
}
```

- `message`：给人看的描述（文案可能变化，不要用来做程序判断）
- `code`：给程序看的稳定错误码（前端应基于它分支）

---

## 错误码一览

| `code`            | HTTP 状态 | 触发场景                                             |
| ----------------- | --------- | ---------------------------------------------------- |
| `VALIDATION_ERROR`| 400       | 请求体校验失败（如 `title` 为空 / 纯空格 / 非字符串）|
| `INVALID_ID`      | 400       | 路径参数 `:id` 不是正整数                            |
| `INVALID_QUERY`   | 400       | 列表查询参数不合法（`page`/`limit`/`sortBy`/`order`）|
| `NOT_FOUND`       | 404       | 指定 `id` 的 note 不存在                             |
| `INTERNAL_ERROR`  | 500       | 服务器 / 数据库出错（真实错误只记录在服务器日志）    |

---

## 状态码一览

| 状态码 | 含义                                     |
| ------ | ---------------------------------------- |
| `200`  | 请求成功（GET 列表 / GET 单个 / PUT）    |
| `201`  | 创建成功（POST）                         |
| `204`  | 删除成功，无返回内容（DELETE）           |
| `400`  | 请求参数不合法                           |
| `404`  | 资源不存在                               |
| `500`  | 服务器 / 数据库内部错误                  |

---

## 接口列表

### GET /api/notes（列表：分页 / 搜索 / 排序）

获取 notes 列表，支持分页、按标题搜索、排序。

#### 查询参数（均为可选）

| 参数     | 类型    | 默认值       | 规则                                             |
| -------- | ------- | ------------ | ------------------------------------------------ |
| `page`   | integer | `1`          | 正整数（≥ 1）                                    |
| `limit`  | integer | `10`         | 1 ~ 100 的整数（上限 100）                       |
| `search` | string  | （无）       | 对 `title` 做模糊匹配（`LIKE %search%`）         |
| `sortBy` | string  | `created_at` | 只能是 `id` / `title` / `created_at` 之一        |
| `order`  | string  | `desc`       | `asc` 或 `desc`（大小写不敏感）                  |

> 任一参数“传了但不合法”即返回 `400 INVALID_QUERY`；不传则用默认值。

#### 成功响应 `200`

```json
{
  "data": [
    {
      "id": 3,
      "title": "my note",
      "content": "hello world",
      "created_at": "2026-07-07T08:17:58.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

| 字段                    | 说明                                       |
| ----------------------- | ------------------------------------------ |
| `data`                  | 当前页的 Note 数组                         |
| `pagination.page`       | 当前页码                                   |
| `pagination.limit`      | 每页条数                                   |
| `pagination.total`      | 符合条件的总条数                           |
| `pagination.totalPages` | 总页数 = `ceil(total / limit)`             |

#### 可能的错误

- `400 INVALID_QUERY`：查询参数不合法
- `500 INTERNAL_ERROR`：数据库出错

#### 示例

```bash
# 默认（第 1 页，每页 10 条，按 created_at 降序）
curl "http://localhost:3000/api/notes"

# 分页
curl "http://localhost:3000/api/notes?page=2&limit=5"

# 搜索标题包含 "hello"
curl "http://localhost:3000/api/notes?search=hello"

# 按 title 升序
curl "http://localhost:3000/api/notes?sortBy=title&order=asc"
```

---

### GET /api/notes/:id（查单个）

按 id 获取单个 note。

#### 路径参数

| 参数 | 类型    | 规则       |
| ---- | ------- | ---------- |
| `id` | integer | 正整数     |

#### 成功响应 `200`

```json
{
  "id": 3,
  "title": "my note",
  "content": "hello world",
  "created_at": "2026-07-07T08:17:58.000Z"
}
```

#### 可能的错误

- `400 INVALID_ID`：`id` 不是正整数（如 `/api/notes/abc`）
- `404 NOT_FOUND`：`id` 合法但 note 不存在
- `500 INTERNAL_ERROR`：数据库出错

#### 示例

```bash
curl "http://localhost:3000/api/notes/3"
```

---

### POST /api/notes（新增）

创建一个 note。

#### 请求体

```json
{
  "title": "my note",
  "content": "hello world"
}
```

| 字段      | 类型   | 必填 | 规则                              |
| --------- | ------ | ---- | --------------------------------- |
| `title`   | string | 是   | 不能为空、不能只有空格            |
| `content` | string | 否   | 内容                              |

#### 成功响应 `201`

返回新建的 Note（含自动生成的 `id` 和 `created_at`）：

```json
{
  "id": 4,
  "title": "my note",
  "content": "hello world",
  "created_at": "2026-07-15T08:05:31.000Z"
}
```

#### 可能的错误

- `400 VALIDATION_ERROR`：`title` 为空 / 纯空格 / 非字符串
- `500 INTERNAL_ERROR`：数据库出错

#### 示例

```bash
curl -X POST "http://localhost:3000/api/notes" \
  -H "Content-Type: application/json" \
  -d '{"title":"my note","content":"hello world"}'
```

---

### PUT /api/notes/:id（更新）

更新指定 id 的 note。

#### 路径参数

| 参数 | 类型    | 规则   |
| ---- | ------- | ------ |
| `id` | integer | 正整数 |

#### 请求体

```json
{
  "title": "updated title",
  "content": "updated content"
}
```

| 字段      | 类型   | 必填 | 规则                              |
| --------- | ------ | ---- | --------------------------------- |
| `title`   | string | 是   | 不能为空、不能只有空格            |
| `content` | string | 否   | 内容                              |

> 说明：当前实现会覆盖 `title` 与 `content`，因此 `title` 视为必填。

#### 成功响应 `200`

返回更新后的 Note。

#### 可能的错误

- `400 INVALID_ID`：`id` 不是正整数
- `400 VALIDATION_ERROR`：`title` 不合法
- `404 NOT_FOUND`：note 不存在
- `500 INTERNAL_ERROR`：数据库出错

#### 示例

```bash
curl -X PUT "http://localhost:3000/api/notes/3" \
  -H "Content-Type: application/json" \
  -d '{"title":"updated","content":"changed"}'
```

---

### DELETE /api/notes/:id（删除）

删除指定 id 的 note。

#### 路径参数

| 参数 | 类型    | 规则   |
| ---- | ------- | ------ |
| `id` | integer | 正整数 |

#### 成功响应 `204`

无返回内容（空 body）。

#### 可能的错误

- `400 INVALID_ID`：`id` 不是正整数
- `404 NOT_FOUND`：note 不存在
- `500 INTERNAL_ERROR`：数据库出错

#### 示例

```bash
curl -X DELETE "http://localhost:3000/api/notes/3"
```
