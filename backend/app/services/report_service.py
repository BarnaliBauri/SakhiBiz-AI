
from io import BytesIO
from datetime import date
from collections import defaultdict
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle,
)
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether,
)

from app.models.transaction import Transaction
from app.models.business_profile import BusinessProfile


PURPLE = colors.HexColor("#80518a")
DARK = colors.HexColor("#38253d")
LIGHT_PURPLE = colors.HexColor("#f5eff7")
GREY = colors.HexColor("#777777")
LIGHT_GREY = colors.HexColor("#f4f4f4")
GREEN = colors.HexColor("#287a55")
AMBER = colors.HexColor("#a36b18")


def generate_business_report(db, user_id):
    # Always retrieve records belonging to the authenticated user.
    profile = (
        db.query(BusinessProfile)
        .filter(BusinessProfile.user_id == user_id)
        .first()
    )

    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(
            Transaction.transaction_date.asc(),
            Transaction.id.asc()
        )
        .all()
    )

    sales = [
        item for item in transactions
        if item.transaction_type == "sale"
    ]

    expenses = [
        item for item in transactions
        if item.transaction_type == "expense"
    ]

    total_sales = sum(float(item.amount or 0) for item in sales)
    total_expenses = sum(float(item.amount or 0) for item in expenses)
    net_amount = total_sales - total_expenses

    expense_categories = defaultdict(float)

    for item in expenses:
        category = item.category or "Uncategorised"
        expense_categories[category] += float(item.amount or 0)

    # Aggregate monthly activity using chronological month keys.
    monthly_totals = defaultdict(
        lambda: {"sales": 0.0, "expenses": 0.0}
    )

    for item in transactions:
        month_key = item.transaction_date.strftime("%Y-%m")

        if item.transaction_type == "sale":
            monthly_totals[month_key]["sales"] += float(item.amount or 0)
        elif item.transaction_type == "expense":
            monthly_totals[month_key]["expenses"] += float(item.amount or 0)

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title="SakhiBiz AI Business Readiness Report",
        author="SakhiBiz AI",
    )

    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="BrandTitle",
        parent=styles["Title"],
        fontSize=23,
        leading=28,
        textColor=PURPLE,
        alignment=TA_CENTER,
        spaceAfter=5,
    ))

    styles.add(ParagraphStyle(
        name="SectionHeading",
        parent=styles["Heading2"],
        fontSize=13,
        leading=17,
        textColor=DARK,
        spaceBefore=12,
        spaceAfter=8,
    ))

    styles.add(ParagraphStyle(
        name="SmallText",
        parent=styles["Normal"],
        fontSize=9,
        leading=13,
        textColor=GREY,
    ))

    styles.add(ParagraphStyle(
        name="BodyTextCustom",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=14,
        textColor=DARK,
        spaceAfter=3,
    ))

    styles.add(ParagraphStyle(
        name="TableText",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=12,
        textColor=DARK,
    ))

    story = []

    def money(value):
        return f"Rs. {value:,.2f}"

    def safe(value, fallback="Not provided"):
        if value is None or str(value).strip() == "":
            return fallback
        return escape(str(value))

    def section(title):
        story.append(Paragraph(title, styles["SectionHeading"]))

    def make_table(data, widths=None):
        table = Table(
            data,
            colWidths=widths,
            repeatRows=1,
            hAlign="LEFT"
        )

        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), PURPLE),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("LEADING", (0, 0), (-1, -1), 12),
            ("GRID", (0, 0), (-1, -1), 0.4,
             colors.HexColor("#e5dce8")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1),
             [colors.white, LIGHT_PURPLE]),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ]))

        return table

    def add_bullet(text):
        story.append(
            Paragraph(
                f"&bull; {text}",
                styles["BodyTextCustom"]
            )
        )
        story.append(Spacer(1, 3))

    # --------------------------------------------------
    # Cover
    # --------------------------------------------------

    story.append(
        Paragraph("SAKHIBIZ AI", styles["BrandTitle"])
    )

    story.append(
        Paragraph(
            "BUSINESS READINESS REPORT",
            ParagraphStyle(
                "ReportSubtitle",
                parent=styles["Normal"],
                alignment=TA_CENTER,
                fontSize=11,
                textColor=DARK,
                spaceAfter=5,
            )
        )
    )

    story.append(
        Paragraph(
            "Your AI Co-Founder. Your Business. Your Growth.",
            ParagraphStyle(
                "Tagline",
                parent=styles["SmallText"],
                alignment=TA_CENTER,
            )
        )
    )

    story.append(Spacer(1, 8 * mm))

    story.append(
        Paragraph(
            f"Report generated on: {date.today().strftime('%d %B %Y')}",
            styles["SmallText"]
        )
    )

    story.append(
        HRFlowable(
            width="100%",
            thickness=1,
            color=PURPLE,
            spaceBefore=8,
            spaceAfter=8
        )
    )

    # --------------------------------------------------
    # 1. Business Profile
    # --------------------------------------------------

    section("1. Business Profile")

    if profile:
        profile_data = [
            ["Field", "Details"],
            ["Business Owner", safe(profile.owner_name)],
            ["Business Name", safe(profile.business_name)],
            ["Business Category", safe(profile.business_category)],
            ["Location", safe(profile.business_location)],
            ["Description", safe(profile.business_description)],
            [
                "Business Start Date",
                safe(profile.business_start_date)
            ],
        ]
    else:
        profile_data = [
            ["Business Profile", "Status"],
            ["Business profile", "Not provided"],
        ]

    story.append(make_table(profile_data))

    # --------------------------------------------------
    # 2. Financial Overview
    # --------------------------------------------------

    section("2. Financial Overview")

    financial_data = [
        ["Financial Metric", "Recorded Amount"],
        ["Total Sales", money(total_sales)],
        ["Total Expenses", money(total_expenses)],
        ["Net Amount Before Other Costs", money(net_amount)],
        ["Sales Transactions", str(len(sales))],
        ["Expense Transactions", str(len(expenses))],
        ["Total Transactions", str(len(transactions))],
    ]

    story.append(make_table(financial_data))
    story.append(Spacer(1, 4 * mm))

    story.append(
        Paragraph(
            "Net amount before other costs is calculated as recorded "
            "sales minus recorded expenses. It is not confirmed profit. "
            "Taxes, loan repayments, unpaid bills and other costs may "
            "not be included in your records.",
            styles["SmallText"]
        )
    )

    # --------------------------------------------------
    # 3. Expense Breakdown
    # --------------------------------------------------

    section("3. Expense Breakdown")

    category_data = [
        ["Expense Category", "Total Amount"]
    ]

    for category, amount in sorted(
        expense_categories.items(),
        key=lambda item: item[1],
        reverse=True
    ):
        category_data.append([
            safe(category),
            money(amount)
        ])

    if not expense_categories:
        category_data.append([
            "No expense records",
            money(0)
        ])

    story.append(make_table(category_data))

    # --------------------------------------------------
    # 4. Monthly Performance
    # --------------------------------------------------

    section("4. Monthly Business Performance")

    monthly_data = [
        ["Month", "Sales", "Expenses"]
    ]

    for month_key in sorted(monthly_totals):
        values = monthly_totals[month_key]

        month_label = date(
            int(month_key[:4]),
            int(month_key[5:7]),
            1
        ).strftime("%b %Y")

        monthly_data.append([
            month_label,
            money(values["sales"]),
            money(values["expenses"]),
        ])

    if not monthly_totals:
        monthly_data.append([
            "No records",
            money(0),
            money(0)
        ])

    story.append(
        make_table(
            monthly_data,
            widths=[55 * mm, 55 * mm, 55 * mm]
        )
    )

    # --------------------------------------------------
    # 5. Business Observations
    # --------------------------------------------------

    section("5. Business Observations")

    observations = []

    if not transactions:
        observations.append(
            "No transactions have been recorded yet. "
            "Start recording sales and expenses to build "
            "your business history."
        )
    else:
        observations.append(
            f"You have recorded {len(sales)} sales and "
            f"{len(expenses)} expense transactions."
        )

        if total_sales == 0:
            observations.append(
                "No sales have been recorded. Record sales "
                "to understand your business revenue."
            )

        if total_expenses == 0:
            observations.append(
                "No expenses have been recorded. Record business "
                "costs to understand your spending."
            )

        if total_sales > 0 and total_expenses > 0:
            observations.append(
                f"Your recorded sales are {money(total_sales)} "
                f"and recorded expenses are {money(total_expenses)}."
            )

        if net_amount < 0:
            observations.append(
                "Recorded expenses exceed recorded sales. "
                "Review your records and check whether all sales "
                "have been entered."
            )
        elif net_amount > 0:
            observations.append(
                "Your recorded sales exceed your recorded expenses. "
                "This is a positive recorded balance before other costs, "
                "not a confirmed profit figure."
            )

        if expense_categories:
            highest_category = max(
                expense_categories,
                key=expense_categories.get
            )

            observations.append(
                f"Your highest recorded expense category is "
                f"{safe(highest_category)}, at "
                f"{money(expense_categories[highest_category])}."
            )

    for observation in observations:
        add_bullet(escape(observation))

    # --------------------------------------------------
    # 6. Information Completeness Checklist
    # --------------------------------------------------

    section("6. Business Information Checklist")

    checklist = [
        ["Information", "Status"],
        [
            "Business profile",
            "Available" if profile else "Not provided"
        ],
        [
            "Business owner name",
            (
                "Available"
                if profile and profile.owner_name
                else "Not provided"
            )
        ],
        [
            "Business name",
            (
                "Available"
                if profile and profile.business_name
                else "Not provided"
            )
        ],
        [
            "Business category",
            (
                "Available"
                if profile and profile.business_category
                else "Not provided"
            )
        ],
        [
            "Business location",
            (
                "Available"
                if profile and profile.business_location
                else "Not provided"
            )
        ],
        [
            "Business description",
            (
                "Available"
                if profile and profile.business_description
                else "Not provided"
            )
        ],
        [
            "Sales records",
            "Available" if sales else "Not recorded"
        ],
        [
            "Expense records",
            "Available" if expenses else "Not recorded"
        ],
    ]

    story.append(make_table(checklist))

    # --------------------------------------------------
    # 7. Funding Preparation Checklist
    # --------------------------------------------------

    section("7. Funding Preparation Checklist")

    story.append(
        Paragraph(
            "The following are common preparation items that may "
            "be requested by lenders or relevant authorities. "
            "SakhiBiz does not currently verify whether you possess "
            "these documents.",
            styles["SmallText"]
        )
    )

    story.append(Spacer(1, 3 * mm))

    preparation_items = [
        "Identity and address proof",
        "Business address or activity proof, where applicable",
        "Bank account statements",
        "Business sales and expense records",
        "Business registration documents, if applicable",
        "Udyam Registration certificate, if applicable",
        "Loan purpose and estimated funding requirement",
        "Relevant quotations or cost estimates, if applicable",
    ]

    preparation_data = [
        ["Preparation Item", "Verification Status"]
    ]

    for item in preparation_items:
        preparation_data.append([
            item,
            "Not verified by SakhiBiz"
        ])

    story.append(make_table(preparation_data))

    # --------------------------------------------------
    # 8. Suggested Next Steps
    # --------------------------------------------------

    section("8. Suggested Next Steps")

    next_steps = []

    if not profile:
        next_steps.append(
            "Complete your business profile with your business name, "
            "category and location."
        )
    else:
        if not profile.business_location:
            next_steps.append(
                "Add your business location to complete your profile."
            )

        if not profile.business_description:
            next_steps.append(
                "Add a short description of your products or services."
            )

    if not sales:
        next_steps.append(
            "Start recording every business sale with its date and amount."
        )

    if not expenses:
        next_steps.append(
            "Record business expenses regularly and select meaningful "
            "expense categories."
        )

    if transactions:
        next_steps.append(
            "Continue recording transactions consistently to build "
            "a more useful financial history."
        )

    if not next_steps:
        next_steps.append(
            "Continue maintaining accurate business records and "
            "keep supporting documents organised."
        )

    for step in next_steps:
        add_bullet(escape(step))

    # --------------------------------------------------
    # Disclaimer and Footer
    # --------------------------------------------------

    story.append(Spacer(1, 7 * mm))

    story.append(
        HRFlowable(
            width="100%",
            thickness=0.7,
            color=PURPLE
        )
    )

    story.append(Spacer(1, 4 * mm))

    story.append(
        Paragraph(
            "IMPORTANT DISCLAIMER: This report is generated from "
            "information recorded in SakhiBiz AI. It is intended "
            "for business understanding and preparation. It is not "
            "a credit score, financial audit, loan eligibility "
            "assessment, loan approval or guarantee of funding. "
            "Financial figures may be incomplete if transactions "
            "or other business costs have not been recorded. "
            "Document checklist items are suggestions and have "
            "not been independently verified.",
            styles["SmallText"]
        )
    )

    story.append(Spacer(1, 4 * mm))

    story.append(
        Paragraph(
            "Generated by SakhiBiz AI | Your AI Co-Founder. "
            "Your Business. Your Growth.",
            styles["SmallText"]
        )
    )

    document.build(story)

    buffer.seek(0)

    return buffer