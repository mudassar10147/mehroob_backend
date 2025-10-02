const mongoose = require('mongoose');
const Blog = require('../src/models/Blog');
const User = require('../src/models/User');
const config = require('../src/config');
const logger = require('../src/config/logger');

const sampleBlogs = [
  {
    title: 'Welcome to Our Startup Journey - Week 1',
    excerpt: 'We are excited to share our startup journey with you. This is our first weekly update where we document our progress, challenges, and learnings.',
    content: `# Welcome to Our Startup Journey!

We are thrilled to officially launch our startup and begin sharing our journey with you. This weekly update series will document our progress, challenges, learnings, and milestones as we build something meaningful.

## What We Accomplished This Week

- **Company Formation**: Officially incorporated our startup and set up legal structure
- **Team Assembly**: Brought together a talented team of 4 co-founders
- **Market Research**: Conducted initial market research and identified our target audience
- **MVP Planning**: Defined the core features for our minimum viable product
- **Funding Strategy**: Outlined our funding approach and prepared pitch deck

## Key Learnings

1. **Market Validation is Critical**: We learned that understanding your target market before building is essential
2. **Team Dynamics Matter**: Having the right team with complementary skills is crucial
3. **Documentation is Key**: Keeping detailed records of decisions and learnings helps avoid repeating mistakes

## Next Week's Goals

- Complete user interviews with 20 potential customers
- Finalize our MVP feature set based on feedback
- Set up development environment and begin coding
- Research potential investors and prepare for initial conversations

## Metrics This Week

- **Team Size**: 4 co-founders
- **Market Research**: 50 potential customers identified
- **Funding Target**: $500K seed round planned
- **Timeline**: 6 months to MVP launch

## Challenges We Faced

- Balancing full-time jobs with startup work
- Deciding on the right business model
- Managing expectations and staying realistic about timelines

## What's Next

We'll be sharing weekly updates every Monday to keep you informed about our progress. We believe in transparency and want to share both our successes and failures as we navigate this exciting journey.

Thank you for following along!`,
    category: 'startup-updates',
    tags: ['startup', 'welcome', 'journey', 'team', 'planning'],
    isFeatured: true,
    isPinned: true,
    status: 'published',
    publishedAt: new Date(),
  },
  {
    title: 'Building Our MVP - Development Update',
    excerpt: 'This week we made significant progress on our MVP development. Here are the key features we implemented and the challenges we overcame.',
    content: `# MVP Development Update

This week marked a major milestone in our startup journey as we completed the core development of our minimum viable product (MVP).

## Features Implemented

### Core Functionality
- **User Authentication**: Secure login and registration system
- **Dashboard**: Clean, intuitive user interface for main features
- **Data Management**: Robust backend for handling user data
- **API Integration**: Seamless connection with third-party services

### User Experience
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Fast Loading**: Optimized for speed and performance
- **Intuitive Navigation**: Easy-to-use interface that requires no training

## Technical Achievements

- **Backend Architecture**: Built scalable Node.js backend with MongoDB
- **Frontend Framework**: Implemented modern React.js frontend
- **Database Design**: Optimized database schema for performance
- **Security**: Implemented comprehensive security measures
- **Testing**: Achieved 90% code coverage with automated tests

## Challenges Overcome

1. **Performance Optimization**: Initially slow database queries, now optimized
2. **Cross-browser Compatibility**: Resolved issues with older browsers
3. **Mobile Responsiveness**: Fine-tuned for various screen sizes
4. **Data Synchronization**: Implemented real-time updates

## User Feedback

We conducted internal testing with 10 beta users:
- **Ease of Use**: 9/10 average rating
- **Performance**: 8.5/10 average rating
- **Design**: 9.2/10 average rating
- **Overall Satisfaction**: 8.8/10 average rating

## Next Steps

- **Beta Testing**: Launch with 100 external users
- **Feature Refinement**: Based on user feedback
- **Performance Monitoring**: Track usage patterns and optimize
- **Security Audit**: Third-party security review

## Technical Stack

- **Backend**: Node.js, Express.js, MongoDB
- **Frontend**: React.js, Redux, Material-UI
- **Infrastructure**: AWS, Docker, Nginx
- **Monitoring**: New Relic, Sentry
- **Testing**: Jest, Cypress

We're excited about the progress and can't wait to share the MVP with our users!`,
    category: 'product-news',
    tags: ['mvp', 'development', 'product', 'technology', 'update'],
    isFeatured: true,
    status: 'published',
    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
  },
  {
    title: 'Meet Our Amazing Team - Behind the Scenes',
    excerpt: 'Get to know the passionate individuals behind our startup. Learn about their backgrounds, motivations, and what drives them to build something great.',
    content: `# Meet Our Amazing Team

Behind every great startup is an incredible team. We're proud to introduce the passionate individuals who are making our vision a reality.

## Our Co-Founders

### Sarah Johnson - CEO & Co-Founder
**Background**: Former product manager at Google with 8 years of experience in tech
**Why She Started This**: "I saw a gap in the market for a solution that could truly help small businesses scale efficiently. I wanted to build something that would make a real difference."
**Fun Fact**: Sarah is a certified yoga instructor and leads team meditation sessions every Friday

### Michael Chen - CTO & Co-Founder
**Background**: Full-stack developer and former tech lead at a successful fintech startup
**Why He Joined**: "The technical challenges here are exactly what I was looking for. Building something from scratch with cutting-edge technology is incredibly rewarding."
**Fun Fact**: Michael can solve a Rubik's cube in under 2 minutes

### Emily Rodriguez - Head of Design & Co-Founder
**Background**: UX/UI designer with experience at top design agencies
**Why She's Here**: "Design isn't just about making things look pretty. It's about solving real problems and creating experiences that users love."
**Fun Fact**: Emily is also a talented illustrator and designed our company logo

### David Kim - Head of Marketing & Co-Founder
**Background**: Growth marketing expert with a track record of scaling startups
**Why He Joined**: "I believe in the mission and the team. The opportunity to build a brand from the ground up is exciting."
**Fun Fact**: David speaks 4 languages fluently

## Our Values

### 1. **Transparency**
We believe in open communication and sharing both successes and failures.

### 2. **Innovation**
We're always looking for better ways to solve problems and improve our product.

### 3. **User-Centric**
Every decision we make is guided by what's best for our users.

### 4. **Collaboration**
We work together as a team, supporting each other and building on each other's ideas.

### 5. **Growth Mindset**
We're constantly learning and improving, both personally and professionally.

## Our Culture

### Work Environment
- **Remote-First**: We work from anywhere, with quarterly team meetups
- **Flexible Hours**: We trust our team to manage their own schedules
- **Learning Budget**: $2,000 per person per year for professional development
- **Health & Wellness**: Comprehensive health benefits and wellness programs

### Team Rituals
- **Monday Standups**: Weekly team sync to align on goals
- **Friday Demos**: Show off what we've built during the week
- **Monthly Retrospectives**: Reflect on what's working and what isn't
- **Quarterly Offsites**: Team building and strategic planning

## What Drives Us

We're not just building a product; we're building a company that we're proud to work for. We believe in:

- **Making a Difference**: Creating value for our users and the community
- **Building Something Lasting**: Not just a quick exit, but a sustainable business
- **Continuous Learning**: Growing both as individuals and as a team
- **Work-Life Balance**: Building a company where people love to work

## Join Our Journey

We're always looking for talented individuals who share our values and want to make an impact. If you're interested in joining our team, check out our careers page or reach out to us directly.

Thank you for being part of our journey!`,
    category: 'team-insights',
    tags: ['team', 'culture', 'values', 'behind-the-scenes', 'company'],
    isFeatured: false,
    status: 'published',
    publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
  },
  {
    title: 'The Technology Behind Our Platform',
    excerpt: 'A deep dive into the technical architecture and technology choices that power our platform. Learn about our tech stack and why we made these decisions.',
    content: `# The Technology Behind Our Platform

Building a scalable, reliable platform requires careful technology choices. Here's a deep dive into our technical architecture and the reasoning behind our decisions.

## Our Tech Stack

### Backend Architecture
- **Node.js**: Chosen for its JavaScript ecosystem and excellent performance
- **Express.js**: Lightweight, flexible web framework
- **MongoDB**: Document-based database perfect for our data structure
- **Redis**: Caching layer for improved performance
- **JWT**: Secure authentication and authorization

### Frontend Technology
- **React.js**: Component-based UI library for maintainable code
- **Redux**: State management for complex application state
- **Material-UI**: Consistent, accessible design system
- **Axios**: HTTP client for API communication
- **React Router**: Client-side routing

### Infrastructure
- **AWS**: Cloud hosting for scalability and reliability
- **Docker**: Containerization for consistent deployments
- **Nginx**: Reverse proxy and load balancer
- **PM2**: Process manager for Node.js applications
- **CloudFront**: CDN for global content delivery

## Architecture Decisions

### Why Node.js?
- **JavaScript Everywhere**: Same language for frontend and backend
- **NPM Ecosystem**: Vast library of packages and tools
- **Performance**: Excellent for I/O-intensive applications
- **Community**: Large, active developer community

### Why MongoDB?
- **Flexible Schema**: Easy to iterate on data models
- **Horizontal Scaling**: Can scale across multiple servers
- **JSON-like Documents**: Natural fit for JavaScript applications
- **Rich Queries**: Powerful querying capabilities

### Why React?
- **Component Reusability**: Build once, use everywhere
- **Virtual DOM**: Efficient rendering and updates
- **Ecosystem**: Rich ecosystem of libraries and tools
- **Community**: Large community and job market

## Performance Optimizations

### Database
- **Indexing**: Strategic indexes for fast queries
- **Aggregation Pipelines**: Efficient data processing
- **Connection Pooling**: Reuse database connections
- **Query Optimization**: Minimize database round trips

### Caching Strategy
- **Redis Caching**: Cache frequently accessed data
- **CDN**: Static asset delivery
- **Browser Caching**: Leverage browser cache
- **API Response Caching**: Cache API responses

### Frontend Optimizations
- **Code Splitting**: Load only necessary code
- **Lazy Loading**: Load components on demand
- **Image Optimization**: Compress and optimize images
- **Bundle Optimization**: Minimize bundle size

## Security Measures

### Authentication & Authorization
- **JWT Tokens**: Stateless authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: Prevent brute force attacks
- **CORS**: Cross-origin resource sharing protection

### Data Protection
- **Input Validation**: Sanitize all user inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content Security Policy
- **HTTPS**: Encrypt all communications

### Infrastructure Security
- **Firewall Rules**: Restrict network access
- **SSL Certificates**: Encrypt data in transit
- **Regular Updates**: Keep dependencies updated
- **Security Monitoring**: Real-time threat detection

## Monitoring & Analytics

### Application Monitoring
- **New Relic**: Application performance monitoring
- **Sentry**: Error tracking and debugging
- **Custom Metrics**: Business-specific KPIs
- **Uptime Monitoring**: Service availability tracking

### User Analytics
- **Google Analytics**: User behavior tracking
- **Custom Events**: Track specific user actions
- **A/B Testing**: Test different features
- **Performance Metrics**: Core Web Vitals

## Development Workflow

### Version Control
- **Git**: Distributed version control
- **GitHub**: Code repository and collaboration
- **Branching Strategy**: Feature branches with PR reviews
- **Automated Testing**: CI/CD pipeline

### Code Quality
- **ESLint**: JavaScript linting
- **Prettier**: Code formatting
- **Jest**: Unit and integration testing
- **Cypress**: End-to-end testing

### Deployment
- **Docker**: Containerized deployments
- **AWS ECS**: Container orchestration
- **Blue-Green Deployments**: Zero-downtime updates
- **Automated Rollbacks**: Quick recovery from issues

## Future Technology Roadmap

### Short Term (3 months)
- **Microservices**: Break down monolithic architecture
- **GraphQL**: More efficient API queries
- **Progressive Web App**: Enhanced mobile experience

### Medium Term (6 months)
- **Machine Learning**: AI-powered features
- **Real-time Features**: WebSocket implementation
- **Mobile Apps**: Native iOS and Android apps

### Long Term (12 months)
- **Edge Computing**: Reduce latency globally
- **Blockchain Integration**: Decentralized features
- **Advanced Analytics**: Predictive insights

## Lessons Learned

### What Worked Well
- **Technology Choices**: Our stack has served us well
- **Architecture**: Scalable and maintainable design
- **Development Process**: Efficient and collaborative
- **Monitoring**: Proactive issue detection

### What We'd Do Differently
- **Database Design**: More normalized approach initially
- **Testing Strategy**: More comprehensive test coverage
- **Documentation**: Better technical documentation
- **Performance**: Earlier performance optimization

## Conclusion

Building a robust platform requires careful technology choices and continuous optimization. Our tech stack has evolved with our needs, and we're constantly learning and improving.

We believe in using the right tool for the job, and our current stack gives us the flexibility to scale and adapt as we grow.

Stay tuned for more technical insights as we continue to build and optimize our platform!`,
    category: 'technology',
    tags: ['technology', 'architecture', 'backend', 'frontend', 'infrastructure'],
    isFeatured: false,
    status: 'published',
    publishedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
  },
  {
    title: 'Our First Paying Customer - A Milestone Story',
    excerpt: 'The story of how we got our first paying customer, the challenges we faced, and the lessons we learned along the way.',
    content: `# Our First Paying Customer - A Milestone Story

Getting your first paying customer is one of the most exciting milestones in any startup journey. Here's the story of how we achieved this important milestone and what we learned along the way.

## The Journey to Our First Customer

### The Challenge
After months of development and testing, we had a working MVP but no paying customers. We knew we had built something valuable, but convincing others to pay for it was proving to be more difficult than expected.

### The Breakthrough
Our first customer came through a cold email outreach campaign. Sarah, our CEO, had been sending personalized emails to potential customers for weeks with little response. Then, one day, she received a reply that changed everything.

## Meet Our First Customer

### The Company
**TechStart Solutions** is a growing SaaS company with 50 employees. They were struggling with inefficient project management and team collaboration.

### The Problem They Faced
- **Scattered Communication**: Team members using different tools
- **Project Visibility**: No clear view of project progress
- **Resource Allocation**: Difficulty tracking team capacity
- **Client Reporting**: Time-consuming manual reports

### How We Helped
Our platform provided:
- **Unified Dashboard**: Single place for all project information
- **Real-time Collaboration**: Team members could work together seamlessly
- **Automated Reporting**: Generate client reports automatically
- **Resource Management**: Clear visibility into team capacity

## The Sales Process

### Initial Contact
- **Cold Email**: Personalized outreach explaining our value proposition
- **Response Time**: 2 days (faster than expected!)
- **Initial Interest**: They were intrigued but skeptical

### Discovery Call
- **Duration**: 45 minutes
- **Key Questions**: Understanding their specific pain points
- **Our Approach**: Focused on their problems, not our features
- **Outcome**: They agreed to a trial

### Trial Period
- **Duration**: 2 weeks
- **Setup Time**: 1 day (we helped with onboarding)
- **Usage**: 15 team members actively using the platform
- **Feedback**: Mostly positive with some feature requests

### Closing the Deal
- **Price**: $500/month for 50 users
- **Contract**: 12-month agreement
- **Payment**: Monthly billing
- **Implementation**: 1 week setup and training

## What We Learned

### 1. **Value Proposition Matters**
- Focus on solving real problems, not showcasing features
- Quantify the value you provide
- Use case studies and testimonials

### 2. **Personalization Works**
- Generic emails get ignored
- Research your prospects thoroughly
- Reference specific pain points in your outreach

### 3. **Trial Periods Are Crucial**
- Let customers experience the value firsthand
- Provide excellent support during trials
- Gather feedback and iterate quickly

### 4. **Pricing Strategy**
- Start with competitive pricing
- Focus on value, not just cost
- Be flexible but not desperate

### 5. **Customer Success**
- Onboarding is critical
- Regular check-ins build relationships
- Happy customers become advocates

## The Impact

### Immediate Results
- **Revenue**: $6,000 ARR from first customer
- **Validation**: Proof that people would pay for our solution
- **Momentum**: Boosted team confidence and motivation
- **Feedback**: Valuable insights for product improvement

### Long-term Benefits
- **Case Study**: Reference customer for future sales
- **Referrals**: They referred us to 3 other companies
- **Product Development**: Their feedback shaped our roadmap
- **Team Morale**: Huge boost to team confidence

## Challenges We Faced

### 1. **Technical Issues**
- Some bugs appeared during trial
- Performance issues with large datasets
- Integration challenges with their existing tools

### 2. **Support Requirements**
- More hand-holding than expected
- Custom feature requests
- Training and onboarding time

### 3. **Expectation Management**
- Balancing feature requests with development capacity
- Managing scope creep
- Setting realistic timelines

## How We Overcame Challenges

### Technical Issues
- **Rapid Response**: Fixed bugs within 24 hours
- **Performance Optimization**: Dedicated sprint for performance
- **Integration Support**: Worked closely with their IT team

### Support Requirements
- **Dedicated Success Manager**: Assigned specific contact
- **Documentation**: Created comprehensive user guides
- **Training Sessions**: Regular group and individual training

### Expectation Management
- **Clear Communication**: Regular updates on development progress
- **Priority Framework**: Categorized feature requests by impact
- **Timeline Transparency**: Honest about development timelines

## Key Metrics

### Customer Metrics
- **Time to Value**: 3 days (from signup to first value)
- **User Adoption**: 80% of team members actively using
- **Satisfaction Score**: 8.5/10
- **Net Promoter Score**: 9/10

### Business Metrics
- **Customer Acquisition Cost**: $200
- **Lifetime Value**: $6,000 (estimated)
- **Churn Rate**: 0% (so far!)
- **Expansion Revenue**: $200/month (additional features)

## Lessons for Other Startups

### 1. **Start with a Problem, Not a Solution**
- Understand your customers' pain points deeply
- Build features that solve real problems
- Validate your assumptions early and often

### 2. **Focus on Customer Success**
- Happy customers are your best marketing
- Invest in onboarding and support
- Regular communication builds relationships

### 3. **Be Flexible and Responsive**
- Adapt to customer needs quickly
- Don't be afraid to pivot based on feedback
- Balance feature requests with your vision

### 4. **Document Everything**
- Keep detailed records of customer interactions
- Track metrics and KPIs religiously
- Learn from both successes and failures

## What's Next

### Immediate Plans
- **Onboard 5 More Customers**: Target similar companies
- **Product Improvements**: Implement feedback from first customer
- **Case Study**: Create detailed case study for marketing
- **Referral Program**: Leverage happy customer for referrals

### Long-term Goals
- **Scale to 100 Customers**: By end of year
- **Expand Features**: Based on customer feedback
- **International Expansion**: Explore global markets
- **Partnership Opportunities**: Strategic partnerships

## Conclusion

Getting our first paying customer was a huge milestone that validated our product and approach. It taught us valuable lessons about sales, customer success, and product development.

The journey from idea to first customer is challenging but incredibly rewarding. We're excited to continue growing and helping more companies solve their problems.

Thank you to our first customer for believing in us and helping us improve our product. Here's to many more successful partnerships!

---

*Have questions about our customer acquisition process? Feel free to reach out to us at hello@ourstartup.com*`,
    category: 'case-studies',
    tags: ['customer', 'sales', 'milestone', 'case-study', 'success'],
    isFeatured: true,
    status: 'published',
    publishedAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000), // 4 weeks ago
  }
];

const seedBlogs = async () => {
  try {
    // Connect to database
    await mongoose.connect(config.database.mongodb.uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info('Connected to database for blog seeding');

    // Find admin user
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      logger.error('Admin user not found. Please run npm run seed:admin first');
      process.exit(1);
    }

    // Clear existing blogs
    await Blog.deleteMany({});

    // Create sample blogs
    for (const blogData of sampleBlogs) {
      const blog = new Blog({
        ...blogData,
        author: admin._id,
        lastModifiedBy: admin._id,
      });
      await blog.save();
    }

    logger.info(`Created ${sampleBlogs.length} sample blog posts`);
    console.log('✅ Sample blog posts created successfully!');
    console.log('📝 You can now view them at: http://localhost:3000/api/blog');

  } catch (error) {
    logger.error('Error seeding blogs:', error);
    console.error('❌ Error creating sample blogs:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

// Run the seeding
seedBlogs();
