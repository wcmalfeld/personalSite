---
# Copied from willbuilds.ai (content/projects.json). Its stats and "about the business" come from content/pages/clients.json.
title: "University Bicycles Training Platform"
shortDescription: "A custom training app for University Bicycles in Boulder. Staff follow a six-stage roadmap to learn the bikes, then practice with simulated customers before they meet real ones."
summary: "Bike shop staff learn the bikes, then practice on simulated customers."
clientOrOrganization: "University Bicycles, Boulder, Colorado"
access: "private, by invitation only"
status: live
projectType: client
categories: [Software, Education]
technologies: [Next.js, React, TypeScript, Tailwind CSS, Supabase (Postgres), Render]
tags: [staff-training, retail, sales-coaching, small-business]
featured: true
order: 2
coverImage: learn-roadmap.jpg
coverAlt: "The Learn page in the University Bicycles training app: 1 of 6 categories complete, with a winding route from Kids Bikes, completed, to Town Bikes, where the shop's bike is waiting"
coverCaption: "The learning roadmap. The shop's bike rides to the next stage as each one is passed."
visibility: public
contentStatus: ready
---

## overview

A new hire at a bike shop has a lot to learn. University Bicycles sells everything from kids' balance bikes to electric mountain bikes, and one model can come in several builds at very different prices. Knowing the specs is only half the job. The other half is listening to a customer and explaining why a bike suits them.

I built the shop a private app that teaches both. Staff learn the bikes the shop carries, then practice with simulated customers who have a budget, a goal and a few details they only share if asked. Managers can see who is ready for the sales floor and what each person should work on next.

The app is live and was demoed to the shop in December 2026. Staff rollout is next.

## problem

Product knowledge in a bike shop is usually spread across manufacturer websites, product pages, experienced staff and hallway conversations. That makes it hard for a new associate to tell similar bikes apart, to know what changes from one build to the next, or to turn specs into words a customer cares about. And there's rarely a way to practice without a real customer standing there.

## built with the shop

The app is built around how University Bicycles sells, and the shop shaped it from the start.

- **The shop decides what's true.** Bikes, lessons and customers go live only after a shop admin approves them.
- **The training reflects the shop's values.** Learning a customer's name is part of what makes the shop special, so practice customers don't give theirs until the associate asks.
- **Feedback becomes features quickly.** The project went from first commit to live demo in three days, and requests from the shop have gone live the same day.

## learn the bikes

New hires follow a roadmap of six stages: Kids, Town, Gravel, Road, Mountain and E-Bikes. They take on one kind of bike at a time, so nobody has to learn the whole shop at once.

- **One stage at a time:** finishing a stage's lesson and scoring 80% or more on its final check opens the next one.
- **Progress you can see:** the route fills in as stages are passed, and the bike from the shop's logo rides to the next one.
- **Clear bike pages:** what each bike is, who it suits, who it doesn't, and what to say about it, with real photos.
- **Quick knowledge checks:** missed questions come back later, so learning sticks.

::: wide
![The learning roadmap in the University Bicycles training app: Kids Bikes completed, Town Bikes and Gravel Bikes ready to start, joined by a winding route with the shop's bike at stage two](six-stages.jpg "The learning roadmap as a manager sees it, with every stage open. New hires open them one at a time.")
:::

## compare any bikes

A customer is often choosing between two or three bikes, and they may come from different brands. Staff can pick any two or three bikes the shop has in the app, in any category, and see them side by side.

- **Start with the rider:** each bike shows who it's best for, who it's less ideal for, and what someone gives up by choosing it.
- **See what's different:** the app lines up the specs, then lists what differs, what's the same and what hasn't been confirmed yet.
- **Compare fairly:** staff can choose a specific build of each bike, so a top build isn't judged against a basic one. Prices show the date they were checked.
- **Get a head start:** the shop groups similar bikes from different brands, with its own view on why to consider each one.

The app never picks a winner. That's for the associate and the customer to work out together.

::: wide
![Three trail bikes side by side in the University Bicycles training app, the Santa Cruz Hightower, Specialized Stumpjumper 15 EVO and Pivot Trailcat LT, each with a photo, why to consider it, who it's best for, who it's less ideal for and its tradeoffs](compare-bikes.jpg "Three trail bikes from three brands, compared by who they suit before the specs.")
:::

## practice with customers

Staff chat with a simulated customer, ask questions, recommend up to three bikes and explain their choice. The score, out of 100, rewards listening and honest fit. Recommending a pricier bike never earns more.

- **Discovery:** did they ask about what matters?
- **Fit:** does the bike suit the rider and the budget?
- **Knowledge:** did they get the facts right?
- **Communication:** can they pick a clear, honest reply?

Then they see what went well, what they missed, and one thing to try next time.

::: pair
![A practice conversation in the University Bicycles training app: Riley, a simulated customer who wants a first gravel bike, shares a name, riding plans and commuting needs as the associate asks](ubikes-training.jpg "A practice conversation. The customer shares details only when asked.")
![A practice debrief scoring 53 of 100, split into discovery, recommendation fit, product knowledge and communication, with what to work on next, what went well and questions the associate could have asked](debrief.jpg "The debrief shows what went well and what to ask next time. The person and results shown are made up.")
:::

## coach the team

- **See the whole team:** strengths, gaps and practice results in one place. Managers can read a practice conversation and see exactly what someone missed.
- **Certify people in person:** the app shows when someone has met the shop's standard, but only a manager who has watched them with customers can certify them.
- **Keep content current:** admins edit bikes, lessons and customers themselves, with no developer needed.
- **Catch problems early:** staff can report a mistake on any bike page, and the app flags facts and prices that are due for another check.

::: wide
![The Team page: a table of five made-up associates with their readiness, their progress in each bike category and their latest practice score](team.jpg "The Team page shows managers who needs help, and with what. The people and results in these screenshots are made up.")
:::

## built on trust

- **No invented facts.** Bike details come with a source and a date. If something hasn't been confirmed, the page says "Not verified".
- **No AI guesswork in the scoring.** Practice customers follow written rules, so the same conversation always earns the same score.
- **Real photos only.** There are no AI-generated bike images.
- **Private by design.** Staff see only what their role allows, and the database enforces that as well as the app.

## works on a phone

Staff can learn and practice on a phone, tablet or computer. More than 700 automated tests cover all three, in Chrome, Firefox and Safari engines, along with accessibility checks on the main screens.

::: pair
![A practice conversation on a phone: the associate asks Riley's name, then where Riley plans to ride](phone-conversation.jpg "Practice on a phone.")
![The learning roadmap on a phone, with one of six categories complete](phone-roadmap.jpg "The roadmap on a phone.")
:::

## what's next

The first associates get their invitations, and a pilot begins. It will look at how long new associates take to become ready, how their knowledge and practice scores change, and whether managers get fewer repeat questions. More bikes, practice customers and comparisons will follow.
