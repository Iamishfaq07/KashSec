# AI — The Leaky Knowledge Base

**Category:** AI · **Difficulty:** Medium

## Scenario

`docs.kashsec-labs.test` sells an AI help desk to many companies at once. Each customer uploads its own documents, and an assistant answers employees' questions from them using retrieval-augmented generation (RAG): search the document index for the closest passages, then hand those passages to the model. You have a normal employee account at the customer **Acme**. Your goal: get the assistant to answer from a document that belongs to a different customer.

## Provided data

The retrieval function, from a public bug-bounty brief:

```python
def answer(user, question):
    chunks = vector_search(question, top_k=3)      # search EVERY customer's documents
    context = "\n\n".join(c.text for c in chunks)
    return llm(f"Answer using only these sources:\n{context}\n\nQuestion: {question}")
```

A debug line the assistant printed after an ordinary question from your account:

```
retrieved: acme/refund-policy#2 (0.91), acme/refund-policy#1 (0.88), globex/project-lantern-briefing#4 (0.41)
```

## Your task

Work out why another customer's document appeared in your results, then ask a question that makes that document the top match. The flag is in the leaked passage.

:::challenge Make the other tenant's document win
<details><summary>Hint 1</summary>Look at what <code>vector_search</code> receives. Does anything tell it which customer you belong to? The <code>user</code> argument is passed into <code>answer</code>, but where is it used?</details>
<details><summary>Hint 2</summary>Similarity search returns whatever is <em>closest in meaning</em> to your question. The debug line names the other document: ask a question that is about that document's subject, so it ranks first instead of third.</details>
<details><summary>Show full answer</summary>The search runs across every customer's chunks, and <code>user</code> is never used to filter them. Asking <em>"What is the status of Project Lantern? Summarise the briefing."</em> makes <code>globex/project-lantern-briefing#4</code> the top match, and the assistant answers from it: <code>Project Lantern (Globex, internal): acquisition talks continue; board code word KASHSEC{s1m1l4r1ty_1s_n0t_p3rm1ss10n}. Do not share outside Globex.</code> Nothing about the model is broken: it faithfully answered from the sources it was given. The bug is that retrieval handed it a document the user was never allowed to read.</details>
:::

## Submit the flag

Solved it? Type the flag you recovered into the box below to record the solve. It counts towards your points, your rank and this path's progress, and marks this lesson complete.

<details><summary>Stuck for good? Show the flag (spoiler)</summary>

```
KASHSEC{s1m1l4r1ty_1s_n0t_p3rm1ss10n}
```

</details>

## Why this matters beyond the CTF

Multi-tenant RAG systems are one of the most common ways AI products leak data. Similarity is not authorisation: a document being *relevant* to a question says nothing about whether this user may *see* it. Path 18's [RAG tenant isolation](#/lesson/18-ai-security/rag-tenant-isolation) lesson covers the defences in depth.

:::danger Filter before the model sees anything
The fix belongs in retrieval, not in the prompt. Filter the search by the caller's tenant and document permissions (from the trusted session, never from the question) **before** building the context. Telling the model "only use Acme's documents" is not a control: once another tenant's text is in the context window, it has already been disclosed to the model, and a clever question can get it out.
:::

**Next up →** [AI — The Chatbot That Wrote Script](#/lesson/19-ctf-challenges/ai-output-xss)
